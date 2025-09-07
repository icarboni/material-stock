import { z } from "zod";

export const VariantSchema = z.object({
    id: z.string(),
    name: z.string(),
    price: z.number(),
    productId: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export type Variant = z.infer<typeof VariantSchema>;

export const VariantsArraySchema = z.array(VariantSchema);
export type VariantsArray = z.infer<typeof VariantsArraySchema>;