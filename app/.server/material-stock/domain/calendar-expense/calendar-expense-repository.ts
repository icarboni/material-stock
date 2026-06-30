import type {
  CalendarExpense,
  UpdateCalendarExpense,
} from "./calendar-expense";

export abstract class CalendarExpenseRepository {
  abstract getCalendarExpenses(): Promise<CalendarExpense[]>;
  abstract updateCalendarExpense(
    id: string,
    calendar: CalendarExpense
  ): Promise<CalendarExpense>;
  abstract updateCalendarExpensePartial(
    id: string,
    calendarData: UpdateCalendarExpense
  ): Promise<CalendarExpense | null>;
  abstract createCalendarExpense(
    calendar: CalendarExpense
  ): Promise<CalendarExpense>;
  abstract deleteCalendarExpense(id: string): Promise<void>;
}
