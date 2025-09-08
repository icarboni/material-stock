import type { CalendarRepository } from "~/.server/material-stock/domain/calendar/calendar-repository";
import { db } from "../../prisma/client";
import { 
  CalendarSchema, 
  type Calendar, 
  type CreateCalendar, 
  type UpdateCalendar,
  mapProductCountToDb,
  mapProductCountFromDb
} from "~/.server/material-stock/domain/calendar/calendar";
import { injectable } from "inversify";

@injectable()
export class PrismaCalendarRepository implements CalendarRepository {
  async create(calendarData: CreateCalendar): Promise<Calendar> {
    const createdCalendar = await db.calendar.create({
      data: {
        customerName: calendarData.customerName,
        device: calendarData.device,
        lockType: calendarData.lockType,
        productCount: mapProductCountToDb(calendarData.productCount),
      },
    });

    return this.mapDbToDomain(createdCalendar);
  }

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
      orderBy: { createdAt: 'desc' },
    });

    return calendars.map((calendar: Calendar) => this.mapDbToDomain(calendar));
  }

  async update(id: string, calendarData: UpdateCalendar): Promise<Calendar | null> {
    const updateData: any = {};
    
    if (calendarData.customerName !== undefined) {
      updateData.customerName = calendarData.customerName;
    }
    if (calendarData.device !== undefined) {
      updateData.device = calendarData.device;
    }
    if (calendarData.lockType !== undefined) {
      updateData.lockType = calendarData.lockType;
    }
    if (calendarData.productCount !== undefined) {
      updateData.productCount = mapProductCountToDb(calendarData.productCount);
    }

    const updatedCalendar = await db.calendar.update({
      where: { id },
      data: updateData,
    });

    return this.mapDbToDomain(updatedCalendar);
  }

  async delete(id: string): Promise<boolean> {
    try {
      await db.calendar.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async findByCustomerName(customerName: string): Promise<Calendar[]> {
    const calendars = await db.calendar.findMany({
      where: {
        customerName: {
          contains: customerName,
          mode: 'insensitive',
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return calendars.map((calendar: Calendar) => this.mapDbToDomain(calendar));
  }

  async getCountByCategory(): Promise<{
    device: Record<string, number>;
    lockType: Record<string, number>;
    productCount: Record<string, number>;
    combinations: Record<string, number>;
  }> {
    const calendars = await db.calendar.findMany();
    
    const deviceCount: Record<string, number> = {};
    const lockTypeCount: Record<string, number> = {};
    const productCount: Record<string, number> = {};
    const combinationCount: Record<string, number> = {};

    calendars.forEach((calendar: Calendar) => {
      // Count by device
      deviceCount[calendar.device] = (deviceCount[calendar.device] || 0) + 1;
      
      // Count by lock type
      lockTypeCount[calendar.lockType] = (lockTypeCount[calendar.lockType] || 0) + 1;
      
      // Count by product count (convert from DB enum to display format)
      const displayCount = mapProductCountFromDb(calendar.productCount === "12" ? "TWELVE" : "TWENTY_FOUR");
      productCount[displayCount] = (productCount[displayCount] || 0) + 1;

      // Count combinations: Device + LockType + ProductCount
      const combination = `${calendar.device} + ${calendar.lockType} + ${displayCount} products`;
      combinationCount[combination] = (combinationCount[combination] || 0) + 1;
    });

    return {
      device: deviceCount,
      lockType: lockTypeCount,
      productCount: productCount,
      combinations: combinationCount,
    };
  }

  private mapDbToDomain(dbCalendar: any): Calendar {
    return CalendarSchema.parse({
      id: dbCalendar.id,
      customerName: dbCalendar.customerName,
      device: dbCalendar.device,
      lockType: dbCalendar.lockType,
      productCount: mapProductCountFromDb(dbCalendar.productCount),
      createdAt: dbCalendar.createdAt,
      updatedAt: dbCalendar.updatedAt,
    });
  }
}
