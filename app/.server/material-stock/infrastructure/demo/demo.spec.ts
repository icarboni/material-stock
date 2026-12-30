import { describe, expect, it } from "vitest";
import { createContainer } from "~/.server/inversify.config";
import { OrderRepository } from "../../domain/order/order-repository";
import { ProductRepository } from "../../domain/product/product-repository";
import { buildBillsOfMaterials } from "../../domain/production/bill-of-materials";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import { ReadOnlyModeError, ShopifyDisabledError } from "../../domain/shared/errors";
import { ShopCatalogGateway, ShopOrderGateway } from "../../domain/shop/shop-gateways";
import { aMaterial, anOrder } from "../../testing/builders";
import { toOrder, toRow } from "../database/repositories/prisma-order-repository";
import { createDemoDataset } from "./demo-dataset";

const now = new Date("2026-03-15T12:00:00Z");
const connection = { shop: "test.myshopify.com", accessToken: "token" };

describe("demo dataset", () => {
  const data = createDemoDataset(now);

  it("is the same for every server instance", () => {
    expect(createDemoDataset(now)).toEqual(data);
  });

  it("only refers to materials and categories that exist", () => {
    expect(() =>
      buildBillsOfMaterials(data.productMaterials, data.rawMaterials)
    ).not.toThrow();
    const categories = new Set(data.categories.map(({ id }) => id));
    expect(data.rawMaterials.every((m) => categories.has(m.categoryId))).toBe(true);
  });

  it("has unique orders, all in the past", () => {
    expect(new Set(data.orders.map(({ id }) => id)).size).toBe(data.orders.length);
    expect(data.orders.every(({ createdAt }) => createdAt < now)).toBe(true);
  });
});

// Both ways of running the demo must be protected. No query is made here, so
// the second one does not need a database.
describe.each(["memory", "postgres"] as const)("demo on %s", (dataSource) => {
  const container = createContainer({ demoMode: true, dataSource });

  it("refuses every write", async () => {
    await expect(
      container.get(RawMaterialRepository).createRawMaterial(aMaterial())
    ).rejects.toThrow(ReadOnlyModeError);
    await expect(container.get(ProductRepository).saveProducts([])).rejects.toThrow(
      ReadOnlyModeError
    );
    await expect(container.get(OrderRepository).saveNewOrders([])).rejects.toThrow(
      ReadOnlyModeError
    );
  });

  it("never reaches Shopify", async () => {
    await expect(
      container.get(ShopCatalogGateway).fetchProducts(connection)
    ).rejects.toThrow(ShopifyDisabledError);
    await expect(
      container.get(ShopOrderGateway).fetchOrders(connection)
    ).rejects.toThrow(ShopifyDisabledError);
  });
});

describe("order rows", () => {
  it("reads a missing customer and address back as null", () => {
    const order = anOrder({ customer: null, shippingAddress: null });
    const row = { ...toRow(order), extraProd: null, updatedAt: now };
    expect(toOrder(row as Parameters<typeof toOrder>[0])).toEqual(order);
  });
});
