import { z } from "zod";

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
});

export type Product = z.infer<typeof ProductSchema>;

export const ProductsArraySchema = z.array(ProductSchema);
export type ProductsArray = z.infer<typeof ProductsArraySchema>;
