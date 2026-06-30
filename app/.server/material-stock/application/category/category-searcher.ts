import { inject, injectable } from "inversify";
import { CategoryRepository } from "../../domain/category/category-repository";
import type { Category } from "../../domain/category/category";

@injectable()
export class CategorySearcher {
  constructor(
    @inject(CategoryRepository)
    private readonly CategoryRepository: CategoryRepository
  ) {}

  async search(): Promise<Category[]> {
    const categories = await this.CategoryRepository.getCategories();
    return categories;
  }
}
