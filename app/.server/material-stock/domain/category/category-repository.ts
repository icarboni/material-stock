import type { Category } from "./category";

export abstract class CategoryRepository {
  abstract getCategories(): Promise<Category[]>;
}
