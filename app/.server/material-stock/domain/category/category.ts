import { z } from "zod";
import { CategoryTag } from "./enum/category-tag";

export const CategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  tag: z.nativeEnum(CategoryTag),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Category = z.infer<typeof CategorySchema>;
