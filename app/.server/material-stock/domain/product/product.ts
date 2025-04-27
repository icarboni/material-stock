import { z } from "zod";

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Product = z.infer<typeof ProductSchema>;

export const ProductsArraySchema = z.array(ProductSchema);
export type ProductsArray = z.infer<typeof ProductsArraySchema>;
