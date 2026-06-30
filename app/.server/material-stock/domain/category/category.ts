import { z } from "zod";
import { CategoryTag } from "./enum/category-tag";

export const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  tag: z.nativeEnum(CategoryTag),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Category = z.infer<typeof CategorySchema>;

export const CategoriesArraySchema = z.array(CategorySchema);
export type CategoriesArray = z.infer<typeof CategoriesArraySchema>;
