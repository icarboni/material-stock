import { z } from "zod";

export const ProductSchema = z.object({
    id: z.string(),
    name: z.string(),
    price: z.number(),
    createdAt: z.date(),
    updatedAt: z.date(),
})

export type Product = z.infer<typeof ProductSchema>;