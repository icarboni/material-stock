import { z } from "zod";
import type { Order } from "../../domain/order/order";
import type { ShopConnection } from "../../domain/shop/shop-connection";
import type { ShopOrderGateway } from "../../domain/shop/shop-gateways";
import { fetchAllPages, PageInfoSchema } from "./paginate";
import { variantName } from "./variant-name";
import { createShopifyQuery, type ShopifyQuery } from "./shopify-client";

// Shopify rejects a query that could cost more than 1,000 points. Every object
// counts as one, so these sizes request about 860. Longer orders are completed
// with a second query.
const LINE_ITEMS = `#graphql
  nodes {
    id
    title
    variantTitle
    currentQuantity
    variant { id }
    discountedUnitPriceAfterAllDiscountsSet { shopMoney { amount } }
  }
  pageInfo { hasNextPage endCursor }
`;

const ORDERS_QUERY = `#graphql
  query Orders($after: String) {
    orders(first: 15, after: $after) {
      nodes {
        id
        name
        test
        tags
        note
        createdAt
        cancelledAt
        app { name }
        customer { id displayName }
        shippingAddress { address1 address2 city province country zip }
        currentTotalPriceSet { shopMoney { amount } }
        currentShippingPriceSet { shopMoney { amount } }
        shippingLine { title }
        lineItems(first: 12) { ${LINE_ITEMS} }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

const LINE_ITEMS_QUERY = `#graphql
  query OrderLineItems($id: ID!, $after: String) {
    order(id: $id) {
      lineItems(first: 100, after: $after) { ${LINE_ITEMS} }
    }
  }
`;

const text = z.string().nullable();

const MoneySchema = z.object({
  shopMoney: z.object({ amount: z.coerce.number() }),
});

const LineItemsSchema = z.object({
  nodes: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      variantTitle: text,
      currentQuantity: z.number().int(),
      variant: z.object({ id: z.string() }).nullable(),
      discountedUnitPriceAfterAllDiscountsSet: MoneySchema,
    })
  ),
  pageInfo: PageInfoSchema,
});

type LineItemNode = z.infer<typeof LineItemsSchema>["nodes"][number];

const OrderNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  test: z.boolean(),
  tags: z.array(z.string()),
  note: text,
  createdAt: z.coerce.date(),
  cancelledAt: z.coerce.date().nullable(),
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
  /** After refunds and edits. */
  currentTotalPriceSet: MoneySchema,
  currentShippingPriceSet: MoneySchema.nullable(),
  shippingLine: z.object({ title: z.string() }).nullable(),
  lineItems: LineItemsSchema,
});

const ResponseSchema = z.object({
  orders: z.object({
    nodes: z.array(OrderNodeSchema),
    pageInfo: PageInfoSchema,
  }),
});

const OrderLineItemsSchema = z.object({
  order: z.object({ lineItems: LineItemsSchema }),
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

    const orders: Order[] = [];
    for (const node of nodes) {
      // Test orders were never paid for.
      if (node.test) continue;
      orders.push(toOrder(node, await fetchLineItems(query, node)));
    }
    return orders;
  }
}

async function fetchLineItems(
  query: ShopifyQuery,
  { id, lineItems }: z.infer<typeof OrderNodeSchema>
): Promise<LineItemNode[]> {
  if (!lineItems.pageInfo.hasNextPage) return lineItems.nodes;
  const rest = await fetchAllPages(async (after) => {
    const data = await query(LINE_ITEMS_QUERY, {
      id,
      after: after ?? lineItems.pageInfo.endCursor,
    });
    return OrderLineItemsSchema.parse(data).order.lineItems;
  });
  return [...lineItems.nodes, ...rest];
}

function toOrder(
  node: z.infer<typeof OrderNodeSchema>,
  lineItems: LineItemNode[]
): Order {
  return {
    id: node.id,
    orderNumber: node.name,
    app: node.app?.name ?? "",
    tags: node.tags,
    customer: node.customer,
    shippingAddress: node.shippingAddress,
    shippingType: node.shippingLine?.title ?? "",
    shippingPrice: node.currentShippingPriceSet?.shopMoney.amount ?? 0,
    totalPrice: node.currentTotalPriceSet.shopMoney.amount,
    notes: node.note,
    items: lineItems.map((item) => ({
      id: item.id,
      variantId: item.variant?.id ?? null,
      productName: item.title,
      variantName: variantName(item.variantTitle),
      quantity: item.currentQuantity,
      unitPrice: item.discountedUnitPriceAfterAllDiscountsSet.shopMoney.amount,
    })),
    cancelledAt: node.cancelledAt,
    createdAt: node.createdAt,
  };
}
