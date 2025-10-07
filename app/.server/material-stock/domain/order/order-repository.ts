import type { Session } from "@shopify/shopify-api";
import type { OrdersArray } from "./order";

export abstract class ShopifyOrderRepository {
  abstract fetchOrders(session: Session): void;
}

export abstract class ShopifyOrderLabelsRepository {
  abstract getOrdersForLabels(session: Session, month?: string): Promise<OrdersArray>;
}

export abstract class OrderRepository {
  abstract getOrders(session: Session): Promise<OrdersArray>;
  abstract getCalendarOrders(session: Session): Promise<OrdersArray>;
}