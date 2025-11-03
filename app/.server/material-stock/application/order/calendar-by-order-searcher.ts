import { inject, injectable } from "inversify";
import { OrderRepository } from "../../domain/order/order-repository";
import type { OrderWithCalendars } from "../../domain/order/order";

@injectable()
export class CalendarsByOrderSearcher {
  constructor(
    @inject(OrderRepository)
    private readonly orderRepository: OrderRepository
  ) {}

  async search(): Promise<OrderWithCalendars[]> {
    const orders = await this.orderRepository.getCalendarsByOrder();
    return orders;
  }
}
