import type { Order } from "../../domain/order/order";
import type { OrderRepository } from "../../domain/order/order-repository";
import { ReadOnlyModeError } from "../../domain/shared/errors";
import { createDemoDataset } from "./demo-dataset";

/** Dates orders relative to each request, so a long-lived server stays recent. */
export class DemoOrderRepository implements OrderRepository {
  async getOrders(): Promise<Order[]> {
    return createDemoDataset(new Date()).orders;
  }

  async saveNewOrders(): Promise<number> {
    throw new ReadOnlyModeError();
  }
}
