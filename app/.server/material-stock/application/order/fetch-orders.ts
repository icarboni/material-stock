import { inject, injectable } from "inversify";
import { ShopifyOrderRepository } from "../../domain/order/order-repository";
import type { Order } from "../../domain/order/order";
import type { Session } from "@shopify/shopify-api";

@injectable()
export class OrderFetcher{
  constructor(
    @inject(ShopifyOrderRepository)
    private readonly orderRepository: ShopifyOrderRepository
  ) {}

  async fetch(session: Session): Promise<void> {
    await this.orderRepository.fetchOrders(session);
  }
}
