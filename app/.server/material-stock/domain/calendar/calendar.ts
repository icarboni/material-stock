import { de } from "@faker-js/faker";
import { z } from "zod";

export const DeviceSchema = z.enum(["Book", "Normal", "Paperwhite", "Otro"]);
export type Device = z.infer<typeof DeviceSchema>;

export const LockTypeSchema = z.enum(["Button", "Ribbon"]);
export type LockType = z.infer<typeof LockTypeSchema>;

export const ProductCountSchema = z.enum(["TWELVE", "TWENTY_FOUR"]);
export type ProductCount = z.infer<typeof ProductCountSchema>;

// Database enum mappings
export const DeviceDbSchema = z.enum(["Book", "Normal", "Paperwhite", "Otro"]);
export type DeviceDb = z.infer<typeof DeviceDbSchema>;

export const LockTypeDbSchema = z.enum(["Button", "Ribbon"]);
export type LockTypeDb = z.infer<typeof LockTypeDbSchema>;

export const ProductCountDbSchema = z.enum(["TWELVE", "TWENTY_FOUR"]);
export type ProductCountDb = z.infer<typeof ProductCountDbSchema>;

export const CalendarSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string(),
  productCount: ProductCountSchema,
  calendarName: z.string(),
  device: DeviceSchema,
  lockType: LockTypeSchema,
  decoration: z.boolean().default(false),
  isPrepared: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Calendar = z.infer<typeof CalendarSchema>;

export const CalendarsArraySchema = z.array(CalendarSchema);
export type CalendarsArray = z.infer<typeof CalendarsArraySchema>;

export const CreateCalendarSchema = CalendarSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CreateCalendar = z.infer<typeof CreateCalendarSchema>;

export const UpdateCalendarSchema = CreateCalendarSchema.partial();
export type UpdateCalendar = z.infer<typeof UpdateCalendarSchema>;
