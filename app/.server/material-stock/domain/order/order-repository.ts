import type { Order } from "./order";

export abstract class OrderRepository {
  /** All orders, newest first. */
  abstract getOrders(): Promise<Order[]>;
  /** Stores orders not seen before and returns how many were added. */
  abstract saveNewOrders(orders: Order[]): Promise<number>;
}
