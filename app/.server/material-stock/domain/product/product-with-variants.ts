import { z } from "zod";
import { ProductSchema } from "./product";
import { VariantSchema } from "../variant/variant";

export const ProductWithVariantsSchema = ProductSchema.extend({
  variants: z.array(VariantSchema),
});

export type ProductWithVariants = z.infer<typeof ProductWithVariantsSchema>;

export const ProductsWithVariantsArraySchema = z.array(ProductWithVariantsSchema);
export type ProductsWithVariantsArray = z.infer<typeof ProductsWithVariantsArraySchema>;