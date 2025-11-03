import { injectable } from "inversify";
import { db } from "../../prisma/client";
import {
  CalendarExpenseSchema,
  type CalendarExpense,
} from "~/.server/material-stock/domain/calendar-expense/calendar-expense";
import type { CalendarExpenseRepository } from "~/.server/material-stock/domain/calendar-expense/calendar-expense-repository";
import { Calendar } from "lucide-react";

@injectable()
export class PrismaCalendarExpenseRepository implements CalendarExpenseRepository {
  async getCalendarExpenses(): Promise<CalendarExpense[]> {
    const calendarExpenses = await db.calendarExpense.findMany();
    return calendarExpenses;
  }

  async createCalendarExpense(calendarExpense: CalendarExpense): Promise<CalendarExpense> {
    console.log("Creating calendar expense in repository:", calendarExpense);
    const createdCalendarExpense = await db.calendarExpense.create({
      data: calendarExpense,
    });
    return CalendarExpenseSchema.parse(createdCalendarExpense);
  }

  async updateCalendarExpense(
    id: string,
    calendar: CalendarExpense
  ): Promise<CalendarExpense> {
    const updatedCalendarExpense = await db.calendarExpense.update({
      where: { id },
      data: calendar,
    });
    return updatedCalendarExpense;
  }

  async deleteCalendarExpense(id: string): Promise<void> {
    await db.calendarExpense.delete({
      where: { id },
    });
  }
}
