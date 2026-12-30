import { describe, expect, it, vi } from "vitest";
import { ShopifyDisabledError } from "../../domain/shared/errors";
import { ShopifyCatalogGateway } from "./shopify-catalog-gateway";
import { GraphqlQueryError } from "@shopify/shopify-api";
import { getShopify, retryWhenThrottled } from "./shopify-client";
import { ShopifyOrderGateway } from "./shopify-order-gateway";

const connection = { shop: "test.myshopify.com", accessToken: "token" };
const date = "2026-03-01T10:00:00Z";

const lineItem = {
  id: "gid://shopify/LineItem/1",
  title: "Greeting card",
  variantTitle: "Single",
  currentQuantity: 2,
  variant: { id: "gid://shopify/ProductVariant/1" },
  discountedUnitPriceAfterAllDiscountsSet: { shopMoney: { amount: "4.05" } },
};
const lineItems = (nodes: unknown[], endCursor: string | null = null) => ({
  nodes,
  pageInfo: { hasNextPage: endCursor !== null, endCursor },
});

const orderNode = {
  id: "gid://shopify/Order/1",
  name: "#1001",
  tags: ["Gift"],
  note: null,
  test: false,
  createdAt: date,
  cancelledAt: null,
  currentTotalPriceSet: { shopMoney: { amount: "42.50" } },
  lineItems: lineItems([lineItem]),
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

  it("keeps what was bought, at the price paid", async () => {
    const query = async () =>
      page([
        {
          ...orderNode,
          cancelledAt: date,
          lineItems: lineItems([
            lineItem,
            { ...lineItem, id: "2", variant: null, variantTitle: null },
          ]),
        },
      ]);
    const [order] = await new ShopifyOrderGateway(() => query).fetchOrders(connection);
    expect(order.cancelledAt).toEqual(new Date(date));
    expect(order.items).toEqual([
      {
        id: "gid://shopify/LineItem/1",
        variantId: "gid://shopify/ProductVariant/1",
        productName: "Greeting card",
        variantName: "Single",
        quantity: 2,
        unitPrice: 4.05,
      },
      expect.objectContaining({ id: "2", variantId: null, variantName: "Standard" }),
    ]);
  });

  it("fetches the rest of an order too long for one page", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce(page([{ ...orderNode, lineItems: lineItems([lineItem], "c1") }]))
      .mockResolvedValueOnce({ order: { lineItems: lineItems([{ ...lineItem, id: "2" }], "c2") } })
      .mockResolvedValueOnce({ order: { lineItems: lineItems([{ ...lineItem, id: "3" }]) } });
    const [order] = await new ShopifyOrderGateway(() => query).fetchOrders(connection);
    expect(order.items).toHaveLength(3);
    expect(query.mock.calls.slice(1).map(([, variables]) => variables)).toEqual([
      { id: orderNode.id, after: "c1" },
      { id: orderNode.id, after: "c2" },
    ]);
  });

  it("skips test orders", async () => {
    const query = async () => page([{ ...orderNode, test: true }]);
    expect(await new ShopifyOrderGateway(() => query).fetchOrders(connection)).toEqual([]);
  });

  it("fails on an unexpected response instead of storing bad data", async () => {
    const query = async () => page([{ ...orderNode, currentTotalPriceSet: { shopMoney: { amount: "free" } } }]);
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

describe("retryWhenThrottled", () => {
  const throttled = new GraphqlQueryError({
    message: "Throttled",
    response: {},
    body: { errors: { graphQLErrors: [{ extensions: { code: "THROTTLED" } }] } },
  });
  const wait = vi.fn(async () => {});

  it("waits and tries again when Shopify is busy", async () => {
    const run = vi.fn().mockRejectedValueOnce(throttled).mockResolvedValue("data");
    expect(await retryWhenThrottled(run, wait)).toBe("data");
    expect(wait).toHaveBeenCalledOnce();
  });

  it("gives up in the end, and at once for other errors", async () => {
    const busy = vi.fn().mockRejectedValue(throttled);
    await expect(retryWhenThrottled(busy, wait)).rejects.toBe(throttled);
    expect(busy).toHaveBeenCalledTimes(6);

    const broken = vi.fn().mockRejectedValue(new Error("Unauthorized"));
    await expect(retryWhenThrottled(broken, wait)).rejects.toThrow("Unauthorized");
    expect(broken).toHaveBeenCalledOnce();
  });
});

it("cannot create a Shopify client in demo mode", () => {
  expect(() => getShopify()).toThrow(ShopifyDisabledError);
});
