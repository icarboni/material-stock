import { describe, expect, it } from "vitest";
import {
  aBomEntry,
  aMaterial,
  anItem,
  anOrder,
  aProduct,
  aSupplierOrder,
  aVariant,
} from "../testing/builders";
import {
  InMemoryOrderRepository,
  InMemoryProductMaterialsRepository,
  InMemoryProductRepository,
  InMemoryRawMaterialRepository,
  InMemorySupplierOrderRepository,
} from "../infrastructure/in-memory/in-memory-repositories";
import { parsePeriod, SalesAnalyst } from "./analytics/sales-analyst";
import { ProductDetailSearcher } from "./catalog/product-detail-searcher";
import { parseExportName, TableExporter } from "./export/table-exporter";
import { OrderSearcher } from "./order/order-searcher";
import { RecentDemandSearcher } from "./production/recent-demand-searcher";
import { PurchasingSearcher } from "./purchasing/purchasing-searcher";
import { UpdateStockDtoSchema } from "./raw-material/raw-material-dto";
import { StockUpdater } from "./raw-material/stock-updater";
import { SearchIndexBuilder } from "./search/search-index-builder";
import { ShopSnapshotLoader } from "./shop/shop-snapshot-loader";

const now = new Date("2026-03-15T12:00:00Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
const longAgo = daysAgo(500);

const box = aMaterial({ id: "box", name: "Box", price: 1, stock: 8, reorderPoint: 2, leadTimeDays: 5 });
const paper = aMaterial({ id: "paper", name: "Paper", price: 0.1, stock: 900 });
const gift = aVariant({ id: "gift", name: "Classic", price: 24, createdAt: longAgo });
const card = aVariant({ id: "card", name: "Single", price: 5, createdAt: longAgo });
const calendar = aVariant({ id: "calendar", name: "Desk", price: 19, createdAt: longAgo });

const sale = (days: number, variantId: string, quantity: number, unitPrice: number) =>
  anOrder({
    orderNumber: `#${days}`,
    createdAt: daysAgo(days),
    items: [anItem({ variantId, quantity, unitPrice })],
  });

const orders = new InMemoryOrderRepository([
  sale(5, "gift", 10, 24),
  sale(6, "card", 4, 5),
  sale(7, "calendar", 1, 19),
  sale(40, "gift", 5, 20),
  sale(70, "card", 1, 5),
  { ...sale(3, "gift", 50, 24), cancelledAt: daysAgo(2) },
]);
const rawMaterials = new InMemoryRawMaterialRepository([box, paper]);
const supplierOrders = new InMemorySupplierOrderRepository([
  aSupplierOrder({ rawMaterialId: "box", supplierName: "BoxCo", quantity: 20, price: 1, createdAt: daysAgo(30) }),
  aSupplierOrder({ rawMaterialId: "box", supplierName: "BoxCo", quantity: 20, price: 0.8, createdAt: daysAgo(400) }),
]);
const shopWith = (orderRepository: InMemoryOrderRepository) =>
  new ShopSnapshotLoader(
    orderRepository,
    new InMemoryProductRepository([
      aProduct({ id: "gifts", name: "Gifts", variants: [gift, card] }),
      aProduct({ id: "calendars", name: "Calendars", variants: [calendar] }),
    ]),
    new InMemoryProductMaterialsRepository([
      aBomEntry("gift", "box", 1),
      aBomEntry("card", "paper", 1),
    ]),
    rawMaterials
  );
const shop = shopWith(orders);

describe("SalesAnalyst", () => {
  const analyst = new SalesAnalyst(shop);

  it("totals the period and says which revenue has no known cost", async () => {
    const { totals } = await analyst.analyse(30, now);
    expect(totals).toEqual({
      revenue: 279,
      units: 15,
      orderCount: 3,
      profit: 249.6, // gifts 230, cards 19.60
      revenueWithoutCost: 19,
    });
  });

  it("compares with the period before when sales go back that far", async () => {
    const { change, trend } = await analyst.analyse(30, now);
    expect(change?.revenue).toBeCloseTo(1.79);
    expect(change?.units).toBe(2);
    expect(trend.current).toHaveLength(30);
    expect(trend.previous).toHaveLength(30);
  });

  it("does not compare with a period that is only partly known", async () => {
    const analysis = await analyst.analyse(90, now);
    expect(analysis.change).toBeNull();
    expect(analysis.trend.previous).toBeNull();
  });

  it("draws the same revenue it totals", async () => {
    const { totals, trend } = await analyst.analyse(365, now);
    const drawn = trend.current.reduce((sum, { revenue }) => sum + revenue, 0);
    expect(drawn).toBeCloseTo(totals.revenue);
  });

  it("counts orders stored without their products", async () => {
    const old = new SalesAnalyst(shopWith(new InMemoryOrderRepository([anOrder()])));
    expect((await old.analyse(30, now)).ordersWithoutItems).toBe(1);
  });

  it("accepts only the offered periods", () => {
    expect(["90", "31", "", null].map(parsePeriod)).toEqual([90, 30, 30, 30]);
  });
});

describe("ProductDetailSearcher", () => {
  const searcher = new ProductDetailSearcher(shop);

  it("combines sales, ranking, recipe and forecast", async () => {
    const product = await searcher.search("gifts", now);
    expect(product).toMatchObject({
      sales: { units: 14, revenue: 260, profit: 249.6 },
      rank: 1,
      productCount: 2,
      lastSoldAt: daysAgo(5),
    });
    expect(product?.unitsChange).toBeCloseTo(1.8);
    expect(product?.weekly).toHaveLength(12);
    // 15 gifts in 60 days use 0.25 boxes a day.
    expect(product?.variants[0].recipe[0]).toMatchObject({ name: "Box", daysLeft: 32 });
  });

  it("returns null for an unknown product", async () => {
    expect(await searcher.search("missing", now)).toBeNull();
  });
});

it("suggests making what sold in the last 30 days", async () => {
  expect([...(await new RecentDemandSearcher(orders).search(now))].sort()).toEqual([
    ["calendar", 1],
    ["card", 4],
    ["gift", 10],
  ]);
});

describe("PurchasingSearcher", () => {
  it("groups what to buy by supplier and limits spend to a year", async () => {
    const low = new InMemoryRawMaterialRepository([{ ...box, stock: 2 }, paper]);
    const loader = new ShopSnapshotLoader(
      orders,
      new InMemoryProductRepository([aProduct({ variants: [gift] })]),
      new InMemoryProductMaterialsRepository([aBomEntry("gift", "box", 1)]),
      low
    );
    const overview = await new PurchasingSearcher(loader, supplierOrders).search(now);

    expect(overview.reorder).toEqual([
      expect.objectContaining({ supplier: "BoxCo", total: overview.reorderTotal }),
    ]);
    expect(overview.reorder[0].lines.map(({ name }) => name)).toEqual(["Box"]);
    expect(overview.spend.total).toBe(20);
    expect(overview.spend.byMonth).toHaveLength(12);
    expect(overview.prices).toEqual([
      expect.objectContaining({ name: "Box", change: expect.closeTo(0.25) }),
    ]);
    expect(overview.purchases[0]).toMatchObject({ materialName: "Box", total: 20 });
  });
});

describe("stock updates", () => {
  it("reads a count and an unknown delivery time from a form", () => {
    expect(
      UpdateStockDtoSchema.parse({ stock: " 12 ", reorderPoint: "0", leadTimeDays: "" })
    ).toEqual({ stock: 12, reorderPoint: 0, leadTimeDays: null });
  });

  it.each([
    ["stock", ""],
    ["stock", "-1"],
    ["stock", "abc"],
    ["reorderPoint", "1.5"],
    ["leadTimeDays", "400"],
  ])("rejects %s = %j", (field, value) => {
    const form = { stock: "1", reorderPoint: "1", leadTimeDays: "1", [field]: value };
    expect(UpdateStockDtoSchema.safeParse(form).error?.issues[0].path).toEqual([field]);
  });

  it("changes only the counted material", async () => {
    const repository = new InMemoryRawMaterialRepository([box, paper]);
    const updater = new StockUpdater(repository);
    const input = { stock: 3, reorderPoint: 4, leadTimeDays: null };

    expect(await updater.update("box", input)).toMatchObject({ name: "Box", ...input });
    expect((await repository.getRawMaterials())[1]).toEqual(paper);
    expect(await updater.update("missing", input)).toBeNull();
  });
});

it("indexes products, materials and orders for quick search", async () => {
  const entries = await new SearchIndexBuilder(shop).build();
  expect(entries.map(({ kind }) => kind)).toEqual([
    "product", "product", "material", "material",
    "order", "order", "order", "order", "order", "order",
  ]);
  expect(entries[0]).toMatchObject({ title: "Gifts", detail: "Classic, Single" });
});

describe("TableExporter", () => {
  const exporter = new TableExporter(
    new OrderSearcher(orders),
    new SalesAnalyst(shop),
    new PurchasingSearcher(shop, supplierOrders)
  );
  const lines = async (name: "orders" | "sales" | "reorder") =>
    (await exporter.export(name, { period: 30, now })).trim().split("\r\n");

  it("exports one row per product sold, and marks cancelled orders", async () => {
    const rows = await lines("orders");
    expect(rows).toHaveLength(7);
    expect(rows[1]).toContain("Cancelled");
  });

  it("exports sales, best sellers first", async () => {
    expect((await lines("sales"))[1]).toBe("Gifts,Classic,10,240,230");
  });

  it("exports a reorder list", async () => {
    expect((await lines("reorder"))[0]).toContain("Quantity to buy");
  });

  it("knows its exports", () => {
    expect([parseExportName("sales"), parseExportName("users")]).toEqual(["sales", null]);
  });
});
