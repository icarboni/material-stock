import type { Calendar, CreateCalendar, UpdateCalendar } from "./calendar";
import type { Session } from "@shopify/shopify-api";

export abstract class CalendarRepository {
  abstract findById(id: string): Promise<Calendar | null>;
  abstract findAll(): Promise<Calendar[]>;
  abstract update(id: string, calendar: UpdateCalendar): Promise<Calendar | null>;
  abstract getCountByCategory(): Promise<{
    combinations: Record<string, number>;
  }>;
  abstract getCountByProductCount(): Promise<Record<string, number>>;
}

export abstract class ShopifyCalendarRepository {
  abstract fetchCalendars(session: Session): Promise<void>;
}