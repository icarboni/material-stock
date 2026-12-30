import {
  CategorySchema,
  type Category,
} from "../../../domain/category/category";
import type { CategoryRepository } from "../../../domain/category/category-repository";
import { getDb } from "../prisma/client";

export class PrismaCategoryRepository implements CategoryRepository {
  async getCategories(): Promise<Category[]> {
    const rows = await getDb().category.findMany({ orderBy: { name: "asc" } });
    return rows.map((row) => CategorySchema.parse(row));
  }
}
