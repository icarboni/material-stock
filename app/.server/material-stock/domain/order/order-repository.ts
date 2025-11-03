import type { Session } from "@shopify/shopify-api";
import type { OrdersArray, OrdersWithCalendarsArray } from "./order";

export abstract class ShopifyOrderRepository {
  abstract fetchOrders(session: Session): void;
}

export abstract class ShopifyOrderLabelsRepository {
  abstract getOrdersForLabels(session: Session, month?: string): Promise<OrdersArray>;
}

export abstract class OrderRepository {
  abstract getOrders(): Promise<OrdersArray>;
  abstract getCalendarOrders(): Promise<OrdersArray>;
  abstract getCalendarsByOrder(): Promise<OrdersWithCalendarsArray>;
}