import type { ProductMaterials } from "./product-materials";    

export abstract class ProductMaterialsRepository {
  abstract getProductMaterials(): Promise<ProductMaterials[]>;
  abstract getProductMaterialByProductId(id: string): Promise<ProductMaterials[]>;
  abstract getProductMaterialByMaterialId(id: string): Promise<ProductMaterials[]>;
  abstract updateProductMaterial(productMaterial: ProductMaterials): Promise<ProductMaterials>;
  abstract deleteProductMaterial(id: string): Promise<void>;
  abstract productMaterialExists(id: string): Promise<boolean>;
}