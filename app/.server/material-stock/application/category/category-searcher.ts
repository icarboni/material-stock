import { inject, injectable } from "inversify";
import type { Category } from "../../domain/category/category";
import { CategoryRepository } from "../../domain/category/category-repository";

@injectable()
export class CategorySearcher {
  constructor(
    @inject(CategoryRepository)
    private readonly categories: CategoryRepository
  ) {}

  async search(): Promise<Category[]> {
    return this.categories.getCategories();
  }
}
