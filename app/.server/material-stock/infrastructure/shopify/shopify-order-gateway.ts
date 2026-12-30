import { z } from "zod";
import type { Order } from "../../domain/order/order";
import type { ShopConnection } from "../../domain/shop/shop-connection";
import type { ShopOrderGateway } from "../../domain/shop/shop-gateways";
import { fetchAllPages, PageInfoSchema } from "./paginate";
import { createShopifyQuery, type ShopifyQuery } from "./shopify-client";

const ORDERS_QUERY = `#graphql
  query Orders($after: String) {
    orders(first: 100, after: $after) {
      nodes {
        id
        name
        tags
        note
        totalPrice
        createdAt
        app { name }
        customer { id displayName }
        shippingAddress { address1 address2 city province country zip }
        currentShippingPriceSet { shopMoney { amount } }
        shippingLine { title }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

const text = z.string().nullable();

const OrderNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  tags: z.array(z.string()),
  note: text,
  totalPrice: z.coerce.number(),
  createdAt: z.coerce.date(),
  app: z.object({ name: z.string() }).nullable(),
  customer: z.object({ id: z.string(), displayName: z.string() }).nullable(),
  shippingAddress: z
    .object({
      address1: text,
      address2: text,
      city: text,
      province: text,
      country: text,
      zip: text,
    })
    .nullable(),
  currentShippingPriceSet: z
    .object({ shopMoney: z.object({ amount: z.coerce.number() }) })
    .nullable(),
  shippingLine: z.object({ title: z.string() }).nullable(),
});

const ResponseSchema = z.object({
  orders: z.object({
    nodes: z.array(OrderNodeSchema),
    pageInfo: PageInfoSchema,
  }),
});

export class ShopifyOrderGateway implements ShopOrderGateway {
  constructor(
    private readonly connect: (
      connection: ShopConnection
    ) => ShopifyQuery = createShopifyQuery
  ) {}

  async fetchOrders(connection: ShopConnection): Promise<Order[]> {
    const query = this.connect(connection);
    const nodes = await fetchAllPages(async (after) => {
      const data = await query(ORDERS_QUERY, { after });
      return ResponseSchema.parse(data).orders;
    });
    return nodes.map(toOrder);
  }
}

function toOrder(node: z.infer<typeof OrderNodeSchema>): Order {
  return {
    id: node.id,
    orderNumber: node.name,
    app: node.app?.name ?? "",
    tags: node.tags,
    customer: node.customer,
    shippingAddress: node.shippingAddress,
    shippingType: node.shippingLine?.title ?? "",
    shippingPrice: node.currentShippingPriceSet?.shopMoney.amount ?? 0,
    totalPrice: node.totalPrice,
    notes: node.note,
    createdAt: node.createdAt,
  };
}
