import { z } from "zod";

export const RawMaterialSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  categoryId: z.string(),
  stock: z.number().int(),
  reorderPoint: z.number().int(),
  /** Days between ordering and receiving it, or null if not known. */
  leadTimeDays: z.number().int().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RawMaterial = z.infer<typeof RawMaterialSchema>;

/** What a stock count can change. */
export type StockSettings = Pick<
  RawMaterial,
  "stock" | "reorderPoint" | "leadTimeDays"
>;

export function needsReorder(
  material: Pick<RawMaterial, "stock" | "reorderPoint">
): boolean {
  return material.stock <= material.reorderPoint;
}
