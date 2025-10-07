import { inject, injectable } from "inversify";
import { OrderRepository } from "../../domain/order/order-repository";
import type { Order } from "../../domain/order/order";
import type { Session } from "@shopify/shopify-api";

@injectable()
export class OrderSearcher {
  constructor(
    @inject(OrderRepository)
    private readonly orderRepository: OrderRepository
  ) {}

  async search(session: Session): Promise<Order[]> {
    const orders = await this.orderRepository.getOrders(session);
    return orders;
  }
}
