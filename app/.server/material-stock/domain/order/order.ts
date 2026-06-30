import { z } from "zod";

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
    address2: z.string().nullish(),
    city: z.string(),
    province: z.string(),
    country: z.string(),
    zip: z.string(),
  }),
  shippingType: z.string(),
  extraProd: z.string().nullish(),
  shippingPrice: z.number(),
  totalPrice: z.number(),
  notes: z.string().nullish(),
  createdAt: z.date().or(z.string()),
});

export type Order = z.infer<typeof OrderSchema>;

export const OrdersArraySchema = z.array(OrderSchema);
export type OrdersArray = z.infer<typeof OrdersArraySchema>;