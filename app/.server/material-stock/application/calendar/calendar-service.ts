import { inject, injectable } from "inversify";
import type {
  Calendar,
  UpdateCalendar,
} from "~/.server/material-stock/domain/calendar/calendar";
import { CalendarRepository } from "~/.server/material-stock/domain/calendar/calendar-repository";

@injectable()
export class CalendarService {
  constructor(
    @inject(CalendarRepository)
    private readonly calendarRepository: CalendarRepository
  ) {}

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

  async getProductCounts(): Promise<Record<string, number>> {
    return await this.calendarRepository.getCountByProductCount();
  } 

  async getCategoryCounts(): Promise<{
    combinations: Record<string, number>;
  }> {
    return await this.calendarRepository.getCountByCategory();
  }
}
