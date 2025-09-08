import { inject, injectable } from "inversify";
import { ShopifyOrderRepository } from "../../domain/order/order-repository";
import type { Order } from "../../domain/order/order";
import type { Session } from "@shopify/shopify-api";

@injectable()
export class OrderSearcher {
  constructor(
    @inject(ShopifyOrderRepository)
    private readonly orderRepository: ShopifyOrderRepository
  ) {}

  async search(session: Session, month?: string): Promise<Order[]> {
    const orders = await this.orderRepository.getOrders(session, month);
    return orders;
  }
}
