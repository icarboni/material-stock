import { inject, injectable } from "inversify";
import type { Order } from "../../domain/order/order";
import type { Session } from "@shopify/shopify-api";
import { ShopifyCalendarRepository } from "../../domain/calendar/calendar-repository";

@injectable()
export class CalendarFetcher {
  constructor(
    @inject(ShopifyCalendarRepository)
    private readonly calendarRepository: ShopifyCalendarRepository
  ) {}

  async fetch(session: Session): Promise<void> {
    await this.calendarRepository.fetchCalendars(session);
  }
}
