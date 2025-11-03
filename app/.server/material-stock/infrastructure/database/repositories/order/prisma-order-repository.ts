import type { OrderRepository } from "~/.server/material-stock/domain/order/order-repository";
import { db } from "../../prisma/client";

import { injectable } from "inversify";
import type { OrdersArray, OrdersWithCalendarsArray } from "~/.server/material-stock/domain/order/order";
import { OrdersArraySchema, OrdersWithCalendarsArraySchema } from "~/.server/material-stock/domain/order/order";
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

  async getCalendarsByOrder(): Promise<OrdersWithCalendarsArray> {
    const orders = await db.order.findMany({
      orderBy: {
        createdAt: "asc",
      },
      where: {
        tags: {has: "Advent Calendar" }
      }
    });

    const calendars = await db.calendar.findMany();

    const ordersWithCalendars = orders.map((order) => ({
      ...order,
      calendars: calendars.filter((calendar) => calendar.orderId === order.orderNumber),
    }));
    ordersWithCalendars.forEach(element => {
    });
    return ordersWithCalendars;
  }
}
