import { describe, expect, it, vi } from "vitest";
import { ShopifyDisabledError } from "../../domain/shared/errors";
import { ShopifyCatalogGateway } from "./shopify-catalog-gateway";
import { getShopify } from "./shopify-client";
import { ShopifyOrderGateway } from "./shopify-order-gateway";

const connection = { shop: "test.myshopify.com", accessToken: "token" };
const date = "2026-03-01T10:00:00Z";

const orderNode = {
  id: "gid://shopify/Order/1",
  name: "#1001",
  tags: ["Gift"],
  note: null,
  totalPrice: "42.50",
  createdAt: date,
  app: { name: "Online Store" },
  customer: { id: "gid://shopify/Customer/1", displayName: "Alba" },
  shippingAddress: {
    address1: "Calle 1",
    address2: null,
    city: "Madrid",
    province: "Madrid",
    country: "Spain",
    zip: "28004",
  },
  currentShippingPriceSet: { shopMoney: { amount: "3.5" } },
  shippingLine: { title: "Standard" },
};

const page = (nodes: unknown[], endCursor: string | null = null) => ({
  orders: { nodes, pageInfo: { hasNextPage: endCursor !== null, endCursor } },
});

describe("ShopifyOrderGateway", () => {
  it("follows the cursor and maps every page", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce(page([orderNode], "cursor-1"))
      .mockResolvedValueOnce(page([{ ...orderNode, id: "gid://shopify/Order/2" }]));

    const orders = await new ShopifyOrderGateway(() => query).fetchOrders(connection);

    expect(query.mock.calls.map(([, variables]) => variables)).toEqual([
      { after: null },
      { after: "cursor-1" },
    ]);
    expect(orders).toHaveLength(2);
    expect(orders[0]).toMatchObject({
      orderNumber: "#1001",
      totalPrice: 42.5,
      shippingPrice: 3.5,
      createdAt: new Date(date),
    });
  });

  it("accepts in-person orders without a customer or address", async () => {
    const query = async () =>
      page([
        {
          ...orderNode,
          app: null,
          customer: null,
          shippingAddress: null,
          shippingLine: null,
          currentShippingPriceSet: null,
        },
      ]);
    const [order] = await new ShopifyOrderGateway(() => query).fetchOrders(connection);
    expect(order).toMatchObject({
      customer: null,
      shippingAddress: null,
      shippingType: "",
      shippingPrice: 0,
    });
  });

  it("fails on an unexpected response instead of storing bad data", async () => {
    const query = async () => page([{ ...orderNode, totalPrice: "free" }]);
    await expect(
      new ShopifyOrderGateway(() => query).fetchOrders(connection)
    ).rejects.toThrow();
  });
});

describe("ShopifyCatalogGateway", () => {
  it("maps variants and renames Shopify's placeholder title", async () => {
    const variant = { price: "12.00", createdAt: date, updatedAt: date };
    const query = async () => ({
      products: {
        nodes: [
          {
            id: "p1",
            title: "Notebook",
            createdAt: date,
            updatedAt: date,
            variants: {
              nodes: [
                { ...variant, id: "v1", title: "Default Title" },
                { ...variant, id: "v2", title: "A5 - Lined" },
              ],
              pageInfo: { hasNextPage: false },
            },
          },
        ],
        pageInfo: { hasNextPage: false, endCursor: null },
      },
    });

    const [product] = await new ShopifyCatalogGateway(() => query).fetchProducts(connection);
    expect(product.name).toBe("Notebook");
    expect(product.variants.map(({ name, price, productId }) => [name, price, productId])).toEqual([
      ["Standard", 12, "p1"],
      ["A5 - Lined", 12, "p1"],
    ]);
  });
});

it("cannot create a Shopify client in demo mode", () => {
  expect(() => getShopify()).toThrow(ShopifyDisabledError);
});
