import { inject, injectable } from "inversify";
import { CalendarExpenseRepository } from "../../domain/calendar-expense/calendar-expense-repository";
import type { CreateCalendarExpenseDto } from "~/_shared/calendars/components/CalendarExpenseManagement/dtos/create-calendar-expense-dto";
import {
  CalendarExpenseSchema,
  type CalendarExpense,
  type UpdateCalendarExpense,
} from "../../domain/calendar-expense/calendar-expense";

@injectable()
export class CalendarExpenseService {
  constructor(
    @inject(CalendarExpenseRepository)
    private readonly calendarExpenseRepository: CalendarExpenseRepository
  ) {}

  async getAll(): Promise<CalendarExpense[]> {
    return await this.calendarExpenseRepository.getCalendarExpenses();
  }

  async update(
    id: string,
    expenseData: CalendarExpense
  ): Promise<CalendarExpense | null> {
    return await this.calendarExpenseRepository.updateCalendarExpense(
      id,
      expenseData
    );
  }

  async updatePartial(
    id: string,
    expenseData: UpdateCalendarExpense
  ): Promise<CalendarExpense | null> {
    return await this.calendarExpenseRepository.updateCalendarExpensePartial(
      id,
      expenseData
    );
  }

  async create(
    expenseData: CreateCalendarExpenseDto
  ): Promise<CalendarExpense> {
    const calendarExpense = CalendarExpenseSchema.parse({
      ...expenseData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const calendarExpenseRes =
      await this.calendarExpenseRepository.createCalendarExpense(
        calendarExpense
      );
    return calendarExpenseRes;
  }
}
