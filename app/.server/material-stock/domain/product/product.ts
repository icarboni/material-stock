import { z } from "zod";
import { VariantSchema } from "../variant/variant";

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const ProductWithVariantsSchema = ProductSchema.extend({
  variants: z.array(VariantSchema),
});

export type ProductWithVariants = z.infer<typeof ProductWithVariantsSchema>;
