import { z } from "zod";

export const OrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  app: z.string(),
  tags: z.array(z.string()),
  /** Null for guest or in-person sales with no customer record. */
  customer: z.object({ id: z.string(), displayName: z.string() }).nullable(),
  /** Null when nothing is shipped. Shopify may omit any single field. */
  shippingAddress: z
    .object({
      address1: z.string().nullish(),
      address2: z.string().nullish(),
      city: z.string().nullish(),
      province: z.string().nullish(),
      country: z.string().nullish(),
      zip: z.string().nullish(),
    })
    .nullable(),
  shippingType: z.string(),
  shippingPrice: z.number(),
  totalPrice: z.number(),
  notes: z.string().nullish(),
  createdAt: z.date(),
});

export type Order = z.infer<typeof OrderSchema>;
