import type { Order } from "./order";

export abstract class OrderRepository {
  /** All orders, newest first. */
  abstract getOrders(): Promise<Order[]>;
  /**
   * Adds new orders and updates stored ones, which may since have been
   * refunded or cancelled. Never deletes. Returns how many were new.
   */
  abstract saveOrders(orders: Order[]): Promise<number>;
}
