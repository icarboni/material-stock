import { injectable } from "inversify";
import { db } from "../../prisma/client";
import {
  CalendarExpenseSchema,
  type CalendarExpense,
  type UpdateCalendarExpense,
} from "~/.server/material-stock/domain/calendar-expense/calendar-expense";
import type { CalendarExpenseRepository } from "~/.server/material-stock/domain/calendar-expense/calendar-expense-repository";

@injectable()
export class PrismaCalendarExpenseRepository
  implements CalendarExpenseRepository
{
  async getCalendarExpenses(): Promise<CalendarExpense[]> {
    const calendarExpenses = await db.calendarExpense.findMany();
    return calendarExpenses;
  }

  async createCalendarExpense(
    calendarExpense: CalendarExpense
  ): Promise<CalendarExpense> {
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

  async updateCalendarExpensePartial(
    id: string,
    calendarData: UpdateCalendarExpense
  ): Promise<CalendarExpense | null> {
    const updateData: any = {};

    if (calendarData.amount !== undefined) {
      updateData.amount = calendarData.amount;
    }
    if (calendarData.returnIVA !== undefined) {
      updateData.returnIVA = calendarData.returnIVA;
    }
    if (calendarData.description !== undefined) {
      updateData.description = calendarData.description;
    }
    if (calendarData.isPackaging !== undefined) {
      updateData.isPackaging = calendarData.isPackaging;
    }
    if (calendarData.only24 !== undefined) {
      updateData.only24 = calendarData.only24;
    }
    if (calendarData.paid !== undefined) {
      updateData.paid = calendarData.paid;
    }

    const updatedCalendarExpense = await db.calendarExpense.update({
      where: { id },
      data: updateData,
    });

    return CalendarExpenseSchema.parse(updatedCalendarExpense);
  }

  async deleteCalendarExpense(id: string): Promise<void> {
    await db.calendarExpense.delete({
      where: { id },
    });
  }
}
