import { z } from "zod";

export const DeviceSchema = z.enum(["Book", "Paper", "Kindle", "KLB"]);
export type Device = z.infer<typeof DeviceSchema>;

export const LockTypeSchema = z.enum(["Button", "Ribbon"]);
export type LockType = z.infer<typeof LockTypeSchema>;

export const ProductCountSchema = z.enum(["12", "24"]);
export type ProductCount = z.infer<typeof ProductCountSchema>;

// Database enum mappings
export const DeviceDbSchema = z.enum(["Book", "Paper", "Kindle", "KLB"]);
export type DeviceDb = z.infer<typeof DeviceDbSchema>;

export const LockTypeDbSchema = z.enum(["Button", "Ribbon"]);
export type LockTypeDb = z.infer<typeof LockTypeDbSchema>;

export const ProductCountDbSchema = z.enum(["TWELVE", "TWENTY_FOUR"]);
export type ProductCountDb = z.infer<typeof ProductCountDbSchema>;

// Helper functions to convert between domain and database enums
export const mapProductCountToDb = (count: ProductCount): ProductCountDb => {
  return count === "12" ? "TWELVE" : "TWENTY_FOUR";
};

export const mapProductCountFromDb = (count: ProductCountDb): ProductCount => {
  return count === "TWELVE" ? "12" : "24";
};

export const CalendarSchema = z.object({
  id: z.string(),
  customerName: z.string().min(1, "Customer name is required"),
  device: DeviceSchema,
  lockType: LockTypeSchema,
  productCount: ProductCountSchema,
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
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
