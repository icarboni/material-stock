import { z } from "zod";

/** One product in an order, with its names as they were when it was bought. */
export const OrderItemSchema = z.object({
  id: z.string(),
  /** Null when the variant no longer exists in the shop. */
  variantId: z.string().nullable(),
  productName: z.string(),
  variantName: z.string(),
  /** Units bought, without removed or refunded ones. */
  quantity: z.number().int(),
  /** Price paid for one unit, after discounts. */
  unitPrice: z.number(),
});

export type OrderItem = z.infer<typeof OrderItemSchema>;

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
  /** Empty for orders stored before the app kept their products. */
  items: z.array(OrderItemSchema),
  cancelledAt: z.date().nullable(),
  createdAt: z.date(),
});

export type Order = z.infer<typeof OrderSchema>;

/** Cancelled orders are kept for reference, but are not sales. */
export function isSale(order: Pick<Order, "cancelledAt">): boolean {
  return order.cancelledAt === null;
}
