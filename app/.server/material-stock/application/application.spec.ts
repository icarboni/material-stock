import { describe, expect, it } from "vitest";
import {
  aBomEntry,
  aMaterial,
  anOrder,
  aProduct,
  anItem,
  aSupplierOrder,
  aVariant,
} from "../testing/builders";
import {
  InMemoryCategoryRepository,
  InMemoryOrderRepository,
  InMemoryProductMaterialsRepository,
  InMemoryProductRepository,
  InMemoryRawMaterialRepository,
  InMemorySupplierOrderRepository,
} from "../infrastructure/in-memory/in-memory-repositories";
import { CatalogSyncer } from "./catalog/catalog-syncer";
import { ProductEconomicsSearcher } from "./catalog/product-economics-searcher";
import { DashboardSummarySearcher } from "./dashboard/dashboard-summary-searcher";
import { OrderSearcher, parseOrderStatus } from "./order/order-searcher";
import { ShopSnapshotLoader } from "./shop/shop-snapshot-loader";
import { OrderSyncer } from "./order/order-syncer";
import { parseDemand, ProductionPlanner } from "./production/production-planner";
import { CreateRawMaterialDtoSchema } from "./raw-material/raw-material-dto";
import { RawMaterialCreator } from "./raw-material/raw-material-creator";
import { RawMaterialSearcher } from "./raw-material/raw-material-searcher";

const connection = { shop: "test.myshopify.com", accessToken: "token" };

const box = aMaterial({ id: "box", name: "Box", price: 1.2, stock: 9, reorderPoint: 12 });
const paper = aMaterial({ id: "paper", name: "Paper", price: 0.1, stock: 500 });
const gift = aVariant({ id: "gift", name: "Classic", price: 24 });
const card = aVariant({ id: "card", name: "Card", price: 5 });
const calendar = aVariant({ id: "calendar", name: "Calendar", price: 19 });

const products = new InMemoryProductRepository([
  aProduct({ name: "Gifts", variants: [gift, card] }),
  aProduct({ name: "Calendars", variants: [calendar] }),
]);
const productMaterials = new InMemoryProductMaterialsRepository([
  aBomEntry("gift", "box", 1),
  aBomEntry("gift", "paper", 3),
  aBomEntry("card", "paper", 1),
]);
const rawMaterials = new InMemoryRawMaterialRepository([box, paper]);
const economics = new ProductEconomicsSearcher(products, productMaterials, rawMaterials);

describe("ProductEconomicsSearcher", () => {
  it("evaluates every variant, including those without materials", async () => {
    const [gifts, calendars] = await economics.search();
    expect(gifts.variants[0]).toMatchObject({
      costing: { materialCost: 1.5, margin: 22.5 },
      capacity: { units: 9, bottleneck: { id: "box" } },
    });
    expect(calendars.variants[0]).toMatchObject({ costing: null, capacity: null });
  });
});

describe("ProductionPlanner", () => {
  const planner = new ProductionPlanner(
    products,
    productMaterials,
    rawMaterials,
    new InMemorySupplierOrderRepository([
      aSupplierOrder({ rawMaterialId: "box", supplierName: "Old Co", createdAt: new Date("2026-01-01") }),
      aSupplierOrder({ rawMaterialId: "box", supplierName: "BoxCo", createdAt: new Date("2026-02-01") }),
    ])
  );

  it("names the most recent supplier of each material", async () => {
    const plan = await planner.plan(new Map([["gift", 10]]));
    expect(plan.requirements).toEqual([
      expect.objectContaining({ name: "Box", shortage: 1, suggestedPurchase: 25, supplier: "BoxCo" }),
      expect.objectContaining({ name: "Paper", shortage: 0, supplier: null }),
    ]);
  });

  it("ignores variants that do not exist", async () => {
    expect((await planner.plan(new Map([["missing", 5]]))).units).toBe(0);
  });
});

describe("parseDemand", () => {
  it("keeps whole quantities from 1 to 9999", () => {
    const params = new URLSearchParams("a=3&b=0&c=-1&d=1.5&e=abc&f=10000&g=9999&h=");
    expect([...parseDemand(params)]).toEqual([["a", 3], ["g", 9999]]);
  });
});

describe("RawMaterialCreator", () => {
  const form = { name: " Twine ", categoryId: "ribbon", price: "0.25", stock: "", reorderPoint: "" };

  it("stores a material built from form values", async () => {
    const repository = new InMemoryRawMaterialRepository();
    const created = await new RawMaterialCreator(repository).create(
      CreateRawMaterialDtoSchema.parse(form)
    );
    expect(created).toMatchObject({ name: "Twine", price: 0.25, stock: 0, reorderPoint: 10, leadTimeDays: null });
    expect(await repository.getRawMaterials()).toEqual([created]);
  });

  it.each([
    ["name", "  "],
    ["price", ""],
    ["price", "-1"],
    ["price", "Infinity"],
    ["price", "abc"],
    ["stock", "1.5"],
    ["stock", "-1"],
    ["reorderPoint", "99999999999"],
    ["categoryId", ""],
  ])("rejects %s = %j", (field, value) => {
    const result = CreateRawMaterialDtoSchema.safeParse({ ...form, [field]: value });
    expect(result.error?.issues[0].path).toEqual([field]);
  });
});

describe("OrderSearcher", () => {
  it("offers labels only for orders of the month that ship somewhere", async () => {
    const createdAt = new Date("2026-03-10");
    const shipped = anOrder({ createdAt });
    const searcher = new OrderSearcher(
      new InMemoryOrderRepository([
        shipped,
        anOrder({ createdAt, shippingAddress: null }),
        anOrder({ createdAt, cancelledAt: createdAt }),
        anOrder({ createdAt: new Date("2026-02-10") }),
      ])
    );
    expect(await searcher.searchShippable("2026-03")).toEqual([shipped]);
  });
});

describe("syncing", () => {
  it("adds new orders and refreshes known ones, without counting them", async () => {
    const known = anOrder();
    const cancelledAt = new Date();
    const repository = new InMemoryOrderRepository([known]);
    const gateway = { fetchOrders: async () => [{ ...known, cancelledAt }, anOrder()] };

    expect(await new OrderSyncer(gateway, repository).sync(connection)).toBe(1);
    const orders = await repository.getOrders();
    expect(orders).toHaveLength(2);
    expect(orders.find(({ id }) => id === known.id)?.cancelledAt).toEqual(cancelledAt);
  });

  it("updates products that already exist", async () => {
    const product = aProduct({ name: "Old name" });
    const repository = new InMemoryProductRepository([product]);
    const gateway = { fetchProducts: async () => [{ ...product, name: "New name" }] };

    expect(await new CatalogSyncer(gateway, repository).sync(connection)).toBe(1);
    expect(await repository.getProductsWithVariants()).toEqual([
      expect.objectContaining({ name: "New name" }),
    ]);
  });
});

describe("OrderSearcher.search", () => {
  const searcher = new OrderSearcher(
    new InMemoryOrderRepository([
      anOrder({ orderNumber: "#1001", items: [anItem({ productName: "Gift box" })] }),
      anOrder({ orderNumber: "#1002", items: [], cancelledAt: new Date() }),
    ])
  );
  const find = async (text: string, status: string | null) =>
    (await searcher.search({ text, status: parseOrderStatus(status) })).map(
      ({ orderNumber }) => orderNumber
    );

  it("finds orders by number, product and status", async () => {
    expect(await find("1002", null)).toEqual(["#1002"]);
    expect(await find(" GIFT ", null)).toEqual(["#1001"]);
    expect(await find("", "cancelled")).toEqual(["#1002"]);
    expect(await find("", "sold")).toEqual(["#1001"]);
    expect(await find("", "unknown")).toHaveLength(2);
  });
});

describe("DashboardSummarySearcher", () => {
  const now = new Date("2026-03-15T12:00:00Z");
  const summarize = (orders = new InMemoryOrderRepository()) =>
    new DashboardSummarySearcher(
      new ShopSnapshotLoader(orders, products, productMaterials, rawMaterials),
      economics
    ).search(now);

  it("summarises stock, margins and what limits production", async () => {
    const summary = await summarize();
    expect(summary.stockValue).toBe(60.8);
    expect(summary.costedVariantCount).toBe(2);
    expect(summary.averageMarginRate).toBeCloseTo((22.5 / 24 + 4.9 / 5) / 2);
    expect(summary.buildCapacity.map(({ id }) => id)).toEqual(["gift", "card"]);
    expect(summary.runningOut.map(({ materialId }) => materialId)).toEqual(["box"]);
  });

  it("ranks what sold in the last 30 days", async () => {
    const { topSellers } = await summarize(
      new InMemoryOrderRepository([
        anOrder({
          createdAt: new Date("2026-03-10"),
          items: [anItem({ variantId: "gift", quantity: 2 }), anItem({ variantId: "calendar", quantity: 5 })],
        }),
        anOrder({
          createdAt: new Date("2025-12-10"),
          items: [anItem({ variantId: "gift", quantity: 9 })],
        }),
      ])
    );
    expect(topSellers.map(({ name, units }) => [name, units])).toEqual([
      ["Calendars", 5],
      ["Gifts", 2],
    ]);
  });

  it("compares the last 30 days with the 30 before", async () => {
    const summary = await summarize(
      new InMemoryOrderRepository([
        anOrder({ createdAt: new Date("2026-03-10"), totalPrice: 30 }),
        anOrder({ createdAt: new Date("2026-02-01"), totalPrice: 20 }),
      ])
    );
    expect(summary.last30Days).toMatchObject({ revenue: 30, orderCount: 1 });
    expect(summary.previous30Days).toMatchObject({ revenue: 20, orderCount: 1 });
    expect(summary.weeklySales).toHaveLength(12);
  });
});
