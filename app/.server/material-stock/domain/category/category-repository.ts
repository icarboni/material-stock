import type { Category } from "./category";

export abstract class CategoryRepository {
    abstract getCategories(): Promise<Category[]>;
    abstract getCategoryById(id: string): Promise<Category>;
    abstract createCategory(category: Category): Promise<Category>;
    abstract updateCategory(category: Category): Promise<Category>;
    abstract deleteCategory(id: string): Promise<void>;
    abstract categoryExists(id: string): Promise<boolean>;
}