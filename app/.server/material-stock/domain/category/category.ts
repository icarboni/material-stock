import { z } from "zod";
import { CategoryTag } from "./enum/category-tag";

export const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  tag: z.enum(CategoryTag),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Category = z.infer<typeof CategorySchema>;
