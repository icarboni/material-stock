import { injectable } from "inversify";
import { db } from "../../prisma/client";
import type { Category } from "../../prisma/generated/client";
import type { CategoryRepository } from "~/.server/material-stock/domain/category/category-repository";
import { CategorySchema } from "~/.server/material-stock/domain/category/category";

@injectable()
export class PrismaCategoryRepository implements CategoryRepository {
    async getCategories(): Promise<Category[]> {
        const categories = await db.category.findMany();
        const parsedCategories = categories.map((category) =>
            CategorySchema.parse(category)
        );
        return parsedCategories;
    }

    async getCategoryById(id: string): Promise<Category> {
        const category = await db.category.findUnique({
            where: { id },
        });
        if (!category) {
            throw new Error(`Category with id ${id} not found`);
        }
        return CategorySchema.parse(category);
    }
    async createCategory(category: Category): Promise<Category> {
        const createdCategory = await db.category.create({
            data: category
        });
        return CategorySchema.parse(createdCategory);
    }

    async updateCategory(category: Category): Promise<Category> {
        const updatedCategory = await db.category.update({
            where: { id: category.id },
            data: category,
        });
        return CategorySchema.parse(updatedCategory);
    }

    async deleteCategory(id: string): Promise<void> {
        await db.category.delete({
            where: { id },
        });
    }

    async categoryExists(id: string): Promise<boolean> {
        const category = await db.category.findUnique({
            where: { id },
        });
        return !!category;
    }
}