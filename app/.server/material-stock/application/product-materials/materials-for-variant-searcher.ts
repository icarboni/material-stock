import { inject, injectable } from "inversify";
import { ProductMaterialsRepository } from "../../domain/product-materials/product-materials-repository";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";

export interface VariantMaterialUsage {
  id: string;
  name: string;
  quantityPerUnit: number;
  stock: number;
  reorderPoint: number;
}

@injectable()
export class MaterialsForVariantSearcher {
  constructor(
    @inject(ProductMaterialsRepository)
    private readonly productMaterialsRepository: ProductMaterialsRepository,
    @inject(RawMaterialRepository)
    private readonly rawMaterialRepository: RawMaterialRepository
  ) {}

  async search(variantId: string): Promise<VariantMaterialUsage[]> {
    const usages = await this.productMaterialsRepository.getProductMaterialByVariantId(
      variantId
    );

    return Promise.all(
      usages.map(async (usage) => {
        const material = await this.rawMaterialRepository.getRawMaterialById(
          usage.rawMaterialId
        );
        return {
          id: material.id,
          name: material.name,
          quantityPerUnit: usage.quantity,
          stock: material.stock,
          reorderPoint: material.reorderPoint,
        };
      })
    );
  }
}
