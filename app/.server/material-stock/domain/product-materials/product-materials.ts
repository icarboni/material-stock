import { z } from "zod";

export const ProductMaterialsSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  rawMaterialId: z.string(),
  quantity: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ProductMaterials = z.infer<typeof ProductMaterialsSchema>;

export const ProductMaterialsArraySchema = z.array(ProductMaterialsSchema);
export type ProductMaterialsArray = z.infer<typeof ProductMaterialsArraySchema>;