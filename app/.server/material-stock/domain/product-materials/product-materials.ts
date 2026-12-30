import { z } from "zod";

/** One line of a variant's bill of materials. */
export const ProductMaterialsSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  rawMaterialId: z.string(),
  /** Units of the raw material consumed to build one unit of the variant. */
  quantity: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ProductMaterials = z.infer<typeof ProductMaterialsSchema>;
