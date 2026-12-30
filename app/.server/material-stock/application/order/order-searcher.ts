import { inject, injectable } from "inversify";
import { isSale, type Order } from "../../domain/order/order";
import { monthOf } from "../../domain/order/order-calendar";
import { OrderRepository } from "../../domain/order/order-repository";

export type OrderStatusFilter = "all" | "sold" | "cancelled";

export function parseOrderStatus(value: string | null): OrderStatusFilter {
  return value === "sold" || value === "cancelled" ? value : "all";
}

export interface OrderFilter {
  /** Matched against the number, customer and products. */
  text: string;
  status: OrderStatusFilter;
}

@injectable()
export class OrderSearcher {
  constructor(
    @inject(OrderRepository)
    private readonly orders: OrderRepository
  ) {}

  async search({ text, status }: OrderFilter = { text: "", status: "all" }): Promise<Order[]> {
    const orders = await this.orders.getOrders();
    const query = text.trim().toLowerCase();
    return orders.filter(
      (order) =>
        (status === "all" || isSale(order) === (status === "sold")) &&
        searchableText(order).includes(query)
    );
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

function searchableText({ orderNumber, customer, items }: Order): string {
  return [
    orderNumber,
    customer?.displayName ?? "Guest",
    ...items.map(({ productName, variantName }) => `${productName} ${variantName}`),
  ]
    .join("\n")
    .toLowerCase();
}
