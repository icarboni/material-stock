import type { CalendarExpense } from "./calendar-expense";

export abstract class CalendarExpenseRepository {
  abstract getCalendarExpenses(): Promise<CalendarExpense[]>;
  abstract updateCalendarExpense(
    id: string,
    calendar: CalendarExpense
  ): Promise<CalendarExpense>;
  abstract createCalendarExpense(
    calendar: CalendarExpense
  ): Promise<CalendarExpense>;
  abstract deleteCalendarExpense(id: string): Promise<void>;
}
