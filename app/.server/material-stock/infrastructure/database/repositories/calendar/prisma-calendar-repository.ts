import type { CalendarRepository } from "~/.server/material-stock/domain/calendar/calendar-repository";
import { db } from "../../prisma/client";
import {
  CalendarSchema,
  type Calendar,
  type CreateCalendar,
  type UpdateCalendar,
} from "~/.server/material-stock/domain/calendar/calendar";
import { injectable } from "inversify";

@injectable()
export class PrismaCalendarRepository implements CalendarRepository {
  async findById(id: string): Promise<Calendar | null> {
    const calendar = await db.calendar.findUnique({
      where: { id },
    });

    if (!calendar) {
      return null;
    }

    return this.mapDbToDomain(calendar);
  }

  async findAll(): Promise<Calendar[]> {
    const calendars = await db.calendar.findMany({
      orderBy: { orderId: "asc" },
    });

    return calendars;
  }

  async update(
    id: string,
    calendarData: UpdateCalendar
  ): Promise<Calendar | null> {
    const updateData: any = {};

    if (calendarData.device !== undefined) {
      updateData.device = calendarData.device;
    }
    if (calendarData.lockType !== undefined) {
      updateData.lockType = calendarData.lockType;
    }
    if (calendarData.productCount !== undefined) {
      updateData.productCount = calendarData.productCount;
    }
    if (calendarData.decoration !== undefined) {
      updateData.decoration = calendarData.decoration;
    }
    if (calendarData.isPrepared !== undefined) {
      updateData.isPrepared = calendarData.isPrepared;
    }
    if (calendarData.calendarName !== undefined) {
      updateData.calendarName = calendarData.calendarName;
    }
    if (calendarData.orderId !== undefined) {
      updateData.orderId = calendarData.orderId;
    }

    const updatedCalendar = await db.calendar.update({
      where: { id },
      data: updateData,
    });

    return this.mapDbToDomain(updatedCalendar);
  }

  async getCountByCategory(): Promise<{
    combinations: Record<string, number>;
  }> {
    const calendars = await db.calendar.findMany();

    const deviceCount: Record<string, number> = {};
    const lockTypeCount: Record<string, number> = {};
    const combinationCount: Record<string, number> = {};

    calendars.forEach((calendar: Calendar) => {
      // Count by device
      deviceCount[calendar.device] = (deviceCount[calendar.device] || 0) + 1;

      // Count by lock type
      lockTypeCount[calendar.lockType] =
        (lockTypeCount[calendar.lockType] || 0) + 1;

      // Count combinations: Device + LockType
      const combination = `${calendar.device}-${calendar.lockType}`;
      combinationCount[combination] = (combinationCount[combination] || 0) + 1;
    });

    return {
      combinations: combinationCount,
    };
  }

  async getCountByProductCount(): Promise<Record<string, number>> {
    const calendars = await db.calendar.findMany();
    const productCount: Record<string, number> = {};

    calendars.forEach((calendar: Calendar) => {
      // Count by product count
      productCount[calendar.productCount] =
        (productCount[calendar.productCount] || 0) + 1;
    });

    return productCount;
  }

  private mapDbToDomain(dbCalendar: any): Calendar {
    return CalendarSchema.parse({
      id: dbCalendar.id,
      orderId: dbCalendar.orderId,
      calendarName: dbCalendar.calendarName,
      device: dbCalendar.device,
      lockType: dbCalendar.lockType,
      productCount: dbCalendar.productCount,
      decoration: dbCalendar.decoration,
      isPrepared: dbCalendar.isPrepared,
      createdAt: dbCalendar.createdAt,
      updatedAt: dbCalendar.updatedAt,
    });
  }
}
