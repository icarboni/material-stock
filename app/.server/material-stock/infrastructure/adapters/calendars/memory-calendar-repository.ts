import type { Calendar, CreateCalendar, UpdateCalendar } from "~/.server/material-stock/domain/calendar/calendar";
import type { CalendarRepository } from "~/.server/material-stock/domain/calendar/calendar-repository";

export class MemoryCalendarRepository implements CalendarRepository {
  private calendars: Calendar[] = [];
  private nextId = 1;

  async create(calendarData: CreateCalendar): Promise<Calendar> {
    const calendar: Calendar = {
      id: this.nextId.toString(),
      ...calendarData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.calendars.push(calendar);
    this.nextId++;
    
    return calendar;
  }

  async findById(id: string): Promise<Calendar | null> {
    return this.calendars.find(calendar => calendar.id === id) || null;
  }

  async findAll(): Promise<Calendar[]> {
    return [...this.calendars];
  }

  async update(id: string, calendarData: UpdateCalendar): Promise<Calendar | null> {
    const index = this.calendars.findIndex(calendar => calendar.id === id);
    if (index === -1) {
      return null;
    }

    this.calendars[index] = {
      ...this.calendars[index],
      ...calendarData,
      updatedAt: new Date(),
    };

    return this.calendars[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = this.calendars.findIndex(calendar => calendar.id === id);
    if (index === -1) {
      return false;
    }

    this.calendars.splice(index, 1);
    return true;
  }

  async findByCustomerName(customerName: string): Promise<Calendar[]> {
    return this.calendars.filter(calendar => 
      calendar.customerName.toLowerCase().includes(customerName.toLowerCase())
    );
  }

  async getCountByCategory(): Promise<{
    device: Record<string, number>;
    lockType: Record<string, number>;
    productCount: Record<string, number>;
    combinations: Record<string, number>;
  }> {
    const deviceCount: Record<string, number> = {};
    const lockTypeCount: Record<string, number> = {};
    const productCount: Record<string, number> = {};
    const combinationCount: Record<string, number> = {};

    this.calendars.forEach(calendar => {
      // Count by device
      deviceCount[calendar.device] = (deviceCount[calendar.device] || 0) + 1;
      
      // Count by lock type
      lockTypeCount[calendar.lockType] = (lockTypeCount[calendar.lockType] || 0) + 1;
      
      // Count by product count
      productCount[calendar.productCount] = (productCount[calendar.productCount] || 0) + 1;

      // Count combinations: Device + LockType + ProductCount
      const combination = `${calendar.device} + ${calendar.lockType} + ${calendar.productCount} products`;
      combinationCount[combination] = (combinationCount[combination] || 0) + 1;
    });

    return {
      device: deviceCount,
      lockType: lockTypeCount,
      productCount: productCount,
      combinations: combinationCount,
    };
  }
}
