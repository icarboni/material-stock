import { z } from "zod";

export const RawMaterialSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  categoryId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RawMaterial = z.infer<typeof RawMaterialSchema>;

export const RawMaterialsArraySchema = z.array(RawMaterialSchema);
export type RawMaterialsArray = z.infer<typeof RawMaterialsArraySchema>;
