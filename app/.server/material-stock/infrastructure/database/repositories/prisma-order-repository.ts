import type { Order as OrderRow, Prisma } from "@prisma/client";
import { OrderSchema, type Order } from "../../../domain/order/order";
import type { OrderRepository } from "../../../domain/order/order-repository";
import { getDb } from "../prisma/client";

export class PrismaOrderRepository implements OrderRepository {
  async getOrders(): Promise<Order[]> {
    const rows = await getDb().order.findMany({ orderBy: { createdAt: "desc" } });
    return rows.map(toOrder);
  }

  async saveNewOrders(orders: Order[]): Promise<number> {
    const { count } = await getDb().order.createMany({
      data: orders.map(toRow),
      skipDuplicates: true,
    });
    return count;
  }
}

/** The JSON columns are required, so a missing customer or address is `{}`. */
export function toOrder(row: OrderRow): Order {
  return OrderSchema.parse({
    ...row,
    customer: emptyToNull(row.customer),
    shippingAddress: emptyToNull(row.shippingAddress),
  });
}

export function toRow(order: Order): Prisma.OrderCreateManyInput {
  return {
    ...order,
    customer: order.customer ?? {},
    shippingAddress: order.shippingAddress ?? {},
  };
}

function emptyToNull(value: Prisma.JsonValue): Prisma.JsonValue {
  const isEmpty =
    typeof value === "object" && value !== null && Object.keys(value).length === 0;
  return isEmpty ? null : value;
}
