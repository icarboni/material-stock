import { inject, injectable } from "inversify";
import { ProductMaterialsRepository } from "../../domain/product-materials/product-materials-repository";
import { ProductRepository } from "../../domain/product/product-repository";
import { buildBillsOfMaterials } from "../../domain/production/bill-of-materials";
import {
  evaluateVariant,
  type VariantEconomics,
} from "../../domain/production/variant-economics";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";

export interface ProductEconomics {
  id: string;
  name: string;
  variants: VariantEconomics[];
}

/** The catalogue with cost, margin and build capacity for every variant. */
@injectable()
export class ProductEconomicsSearcher {
  constructor(
    @inject(ProductRepository)
    private readonly products: ProductRepository,
    @inject(ProductMaterialsRepository)
    private readonly productMaterials: ProductMaterialsRepository,
    @inject(RawMaterialRepository)
    private readonly rawMaterials: RawMaterialRepository
  ) {}

  async search(): Promise<ProductEconomics[]> {
    const [products, productMaterials, materials] = await Promise.all([
      this.products.getProductsWithVariants(),
      this.productMaterials.getProductMaterials(),
      this.rawMaterials.getRawMaterials(),
    ]);
    const bills = buildBillsOfMaterials(productMaterials, materials);

    return products.map(({ id, name, variants }) => ({
      id,
      name,
      variants: variants.map((variant) =>
        evaluateVariant(variant, bills.get(variant.id) ?? [])
      ),
    }));
  }
}
