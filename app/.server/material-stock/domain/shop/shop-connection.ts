import { z } from "zod";

/** What the application needs to know to talk to a merchant's shop. */
export const ShopConnectionSchema = z.object({
  shop: z.string().min(1),
  accessToken: z.string().min(1),
});

export type ShopConnection = z.infer<typeof ShopConnectionSchema>;
