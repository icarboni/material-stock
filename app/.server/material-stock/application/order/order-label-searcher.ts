import { inject, injectable } from "inversify";
import { ShopifyOrderLabelsRepository } from "../../domain/order/order-repository";
import type { Order } from "../../domain/order/order";
import type { Session } from "@shopify/shopify-api";

@injectable()
export class OrderLabelsSearcher {
  constructor(
    @inject(ShopifyOrderLabelsRepository)
    private readonly orderRepository: ShopifyOrderLabelsRepository
  ) {}

  async search(session: Session, month?: string): Promise<Order[]> {
    const orders = await this.orderRepository.getOrdersForLabels(session, month);
    return orders;
  }
}
