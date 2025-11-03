import { z } from "zod";
import { DeviceSchema, LockTypeSchema, ProductCountSchema } from "../calendar/calendar";

export const OrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  app: z.string(),
  tags: z.array(z.string()),
  customer: z.object({
    id: z.string(),
    displayName: z.string(),
  }),
  shippingAddress: z.object({
    id: z.string(),
    address1: z.string(),
    address2: z.string().optional(),
    city: z.string(),
    province: z.string(),
    country: z.string(),
    zip: z.string(),
  }),
  shippingType: z.string(),
  extraProd: z.string().optional(),
  shippingPrice: z.number(),
  totalPrice: z.number(),
  notes: z.string().optional(),
  createdAt: z.date().or(z.string()),
});

export type Order = z.infer<typeof OrderSchema>;

export const OrdersArraySchema = z.array(OrderSchema);
export type OrdersArray = z.infer<typeof OrdersArraySchema>;

export const OrderWithCalendarsSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  tags: z.array(z.string()),
  customer: z.object({
    id: z.string(),
    displayName: z.string(),
  }),
  shippingAddress: z.object({
    id: z.string(),
    address1: z.string(),
    address2: z.string().optional(),
    city: z.string(),
    province: z.string(),
    country: z.string(),
    zip: z.string(),
  }),
  calendars: z
    .object({
      id: z.string().uuid(),
      orderId: z.string(),
      productCount: ProductCountSchema,
      calendarName: z.string(),
      device: DeviceSchema,
      lockType: LockTypeSchema,
      decoration: z.boolean(),
      isPrepared: z.boolean()
    })
    .array(),
  shippingType: z.string(),
  shippingPrice: z.number(),
  totalPrice: z.number(),
  extraProd: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.date().or(z.string()),
});

export type OrderWithCalendars = z.infer<typeof OrderWithCalendarsSchema>;

export const OrdersWithCalendarsArraySchema = z.array(OrderWithCalendarsSchema);
export type OrdersWithCalendarsArray = z.infer<typeof OrdersWithCalendarsArraySchema>;