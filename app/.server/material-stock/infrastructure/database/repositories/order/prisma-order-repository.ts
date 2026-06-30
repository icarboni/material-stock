import type { OrderRepository } from "~/.server/material-stock/domain/order/order-repository";
import { db } from "../../prisma/client";

import { injectable } from "inversify";
import type { OrdersArray } from "~/.server/material-stock/domain/order/order";
import { OrdersArraySchema } from "~/.server/material-stock/domain/order/order";

@injectable()
export class PrismaOrderRepository implements OrderRepository {
  async getOrders(): Promise<OrdersArray> {
    const orders = await db.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    return OrdersArraySchema.parse(orders);
  }
}
