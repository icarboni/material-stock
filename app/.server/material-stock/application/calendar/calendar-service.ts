import { inject, injectable } from "inversify";
import type {
  Calendar,
  CreateCalendar,
  UpdateCalendar,
} from "~/.server/material-stock/domain/calendar/calendar";
import { CalendarRepository } from "~/.server/material-stock/domain/calendar/calendar-repository";

@injectable()
export class CalendarService {
  constructor(
    @inject(CalendarRepository)
    private readonly calendarRepository: CalendarRepository
  ) {}

  async createCalendar(calendarData: CreateCalendar): Promise<Calendar> {
    return await this.calendarRepository.create(calendarData);
  }

  async getCalendarById(id: string): Promise<Calendar | null> {
    return await this.calendarRepository.findById(id);
  }

  async getAllCalendars(): Promise<Calendar[]> {
    return await this.calendarRepository.findAll();
  }

  async updateCalendar(
    id: string,
    calendarData: UpdateCalendar
  ): Promise<Calendar | null> {
    return await this.calendarRepository.update(id, calendarData);
  }

  async deleteCalendar(id: string): Promise<boolean> {
    return await this.calendarRepository.delete(id);
  }

  async searchCalendarsByCustomer(customerName: string): Promise<Calendar[]> {
    return await this.calendarRepository.findByCustomerName(customerName);
  }

  async getCategoryCounts(): Promise<{
    device: Record<string, number>;
    lockType: Record<string, number>;
    productCount: Record<string, number>;
  }> {
    return await this.calendarRepository.getCountByCategory();
  }
}
