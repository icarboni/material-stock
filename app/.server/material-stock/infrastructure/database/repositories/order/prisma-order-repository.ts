import type { OrderRepository } from "~/.server/material-stock/domain/order/order-repository";
import { db } from "../../prisma/client";

import { injectable } from "inversify";
import type { OrdersArray } from "~/.server/material-stock/domain/order/order";
import { OrdersArraySchema } from "~/.server/material-stock/domain/order/order";
import type { Session } from "@shopify/shopify-api";

@injectable()
export class PrismaOrderRepository implements OrderRepository {
  async getOrders(): Promise<OrdersArray> {
    const orders = await db.order.findMany({
      orderBy: {
        createdAt: "desc",
      }
    });
    return orders;
  }

  async getCalendarOrders(): Promise<OrdersArray> {
    const orders = await db.order.findMany({
      orderBy: {
        createdAt: "asc",
      },
      where: {
        tags: {has: "Advent Calendar" }
      }
    });
    return orders;
  }
}
