import type {
  Order as OrderRow,
  OrderItem as OrderItemRow,
  Prisma,
} from "@prisma/client";
import { OrderSchema, type Order } from "../../../domain/order/order";
import type { OrderRepository } from "../../../domain/order/order-repository";
import { getDb } from "../prisma/client";

/** Orders written per transaction, so a long history does not hold one open. */
const BATCH_SIZE = 100;

export class PrismaOrderRepository implements OrderRepository {
  async getOrders(): Promise<Order[]> {
    const rows = await getDb().order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toOrder);
  }

  async saveOrders(orders: Order[]): Promise<number> {
    let added = 0;
    for (let start = 0; start < orders.length; start += BATCH_SIZE) {
      added += await saveBatch(orders.slice(start, start + BATCH_SIZE));
    }
    return added;
  }
}

async function saveBatch(orders: Order[]): Promise<number> {
  const db = getDb();
  const ids = orders.map(({ id }) => id);
  const stored = await db.order.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });
  const known = new Set(stored.map(({ id }) => id));

  await db.$transaction([
    db.order.createMany({
      data: orders.filter(({ id }) => !known.has(id)).map(toRow),
      skipDuplicates: true,
    }),
    ...orders
      .filter(({ id }) => known.has(id))
      .map((order) => db.order.update({ where: { id: order.id }, data: toRow(order) })),
    db.orderItem.deleteMany({ where: { orderId: { in: ids } } }),
    db.orderItem.createMany({ data: orders.flatMap(toItemRows) }),
  ]);
  return orders.length - known.size;
}

/** The JSON columns are required, so a missing customer or address is `{}`. */
export function toOrder(row: OrderRow & { items: OrderItemRow[] }): Order {
  return OrderSchema.parse({
    ...row,
    customer: emptyToNull(row.customer),
    shippingAddress: emptyToNull(row.shippingAddress),
  });
}

export function toRow({ items: _, ...order }: Order): Prisma.OrderCreateManyInput {
  return {
    ...order,
    customer: order.customer ?? {},
    shippingAddress: order.shippingAddress ?? {},
  };
}

export function toItemRows(order: Order): Prisma.OrderItemCreateManyInput[] {
  return order.items.map((item) => ({ ...item, orderId: order.id }));
}

function emptyToNull(value: Prisma.JsonValue): Prisma.JsonValue {
  const isEmpty =
    typeof value === "object" && value !== null && Object.keys(value).length === 0;
  return isEmpty ? null : value;
}
