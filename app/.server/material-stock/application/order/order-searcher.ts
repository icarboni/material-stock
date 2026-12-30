import { inject, injectable } from "inversify";
import { isSale, type Order } from "../../domain/order/order";
import { monthOf } from "../../domain/order/order-calendar";
import { OrderRepository } from "../../domain/order/order-repository";

@injectable()
export class OrderSearcher {
  constructor(
    @inject(OrderRepository)
    private readonly orders: OrderRepository
  ) {}

  async search(): Promise<Order[]> {
    return this.orders.getOrders();
  }

  /** Orders of a `YYYY-MM` month to print a label for: not cancelled, with an address. */
  async searchShippable(month: string): Promise<Order[]> {
    const orders = await this.orders.getOrders();
    return orders.filter(
      (order) =>
        isSale(order) &&
        order.shippingAddress &&
        monthOf(order.createdAt) === month
    );
  }
}
