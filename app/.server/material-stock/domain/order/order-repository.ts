import type { Session } from "@shopify/shopify-api";
import type { OrdersArray } from "./order";

export abstract class ShopifyOrderRepository {
  abstract getOrders(session: Session, month?: string): Promise<OrdersArray>;
}
