import type { ProductMaterials } from "./product-materials";

export abstract class ProductMaterialsRepository {
  abstract getProductMaterials(): Promise<ProductMaterials[]>;
}
