import type { Calendar, CreateCalendar, UpdateCalendar } from "./calendar";

export abstract class CalendarRepository {
  abstract create(calendar: CreateCalendar): Promise<Calendar>;
  abstract findById(id: string): Promise<Calendar | null>;
  abstract findAll(): Promise<Calendar[]>;
  abstract update(id: string, calendar: UpdateCalendar): Promise<Calendar | null>;
  abstract delete(id: string): Promise<boolean>;
  abstract findByCustomerName(customerName: string): Promise<Calendar[]>;
  abstract getCountByCategory(): Promise<{
    device: Record<string, number>;
    lockType: Record<string, number>;
    productCount: Record<string, number>;
    combinations: Record<string, number>;
  }>;
}
