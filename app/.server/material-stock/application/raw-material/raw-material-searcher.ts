import { inject, injectable } from "inversify";
import { CategoryRepository } from "../../domain/category/category-repository";
import {
  needsReorder,
  type RawMaterial,
} from "../../domain/raw-material/raw-material";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import { roundMoney } from "../../domain/shared/money";

export interface RawMaterialListItem extends RawMaterial {
  categoryName: string;
  stockValue: number;
  needsReorder: boolean;
}

@injectable()
export class RawMaterialSearcher {
  constructor(
    @inject(RawMaterialRepository)
    private readonly rawMaterials: RawMaterialRepository,
    @inject(CategoryRepository)
    private readonly categories: CategoryRepository
  ) {}

  async search(): Promise<RawMaterialListItem[]> {
    const [materials, categories] = await Promise.all([
      this.rawMaterials.getRawMaterials(),
      this.categories.getCategories(),
    ]);
    const categoryNames = new Map(categories.map((c) => [c.id, c.name]));

    return materials.map((material) => ({
      ...material,
      categoryName: categoryNames.get(material.categoryId) ?? "Uncategorised",
      stockValue: roundMoney(material.stock * material.price),
      needsReorder: needsReorder(material),
    }));
  }
}
