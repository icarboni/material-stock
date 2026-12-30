import { inject, injectable } from "inversify";
import { OrderRepository } from "../../domain/order/order-repository";
import type { ShopConnection } from "../../domain/shop/shop-connection";
import { ShopOrderGateway } from "../../domain/shop/shop-gateways";

/** Copies orders from the shop and refreshes known ones. Returns how many were new. */
@injectable()
export class OrderSyncer {
  constructor(
    @inject(ShopOrderGateway)
    private readonly shop: ShopOrderGateway,
    @inject(OrderRepository)
    private readonly orders: OrderRepository
  ) {}

  async sync(connection: ShopConnection): Promise<number> {
    return this.orders.saveOrders(await this.shop.fetchOrders(connection));
  }
}
