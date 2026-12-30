import { z } from "zod";

export const RawMaterialSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  categoryId: z.string(),
  stock: z.number().int(),
  reorderPoint: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RawMaterial = z.infer<typeof RawMaterialSchema>;

export function needsReorder(
  material: Pick<RawMaterial, "stock" | "reorderPoint">
): boolean {
  return material.stock <= material.reorderPoint;
}
