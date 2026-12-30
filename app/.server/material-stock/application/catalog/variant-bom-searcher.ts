import { inject, injectable } from "inversify";
import { ProductMaterialsRepository } from "../../domain/product-materials/product-materials-repository";
import { ProductRepository } from "../../domain/product/product-repository";
import { buildBillsOfMaterials } from "../../domain/production/bill-of-materials";
import {
  evaluateVariant,
  unitsFromLine,
  type VariantEconomics,
} from "../../domain/production/variant-economics";
import { needsReorder } from "../../domain/raw-material/raw-material";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import { roundMoney } from "../../domain/shared/money";

export interface VariantBom {
  productName: string;
  variant: VariantEconomics;
  lines: {
    materialId: string;
    name: string;
    quantityPerUnit: number;
    cost: number;
    stock: number;
    needsReorder: boolean;
    unitsPossible: number;
  }[];
}

/** One variant's bill of materials, or null if the variant does not exist. */
@injectable()
export class VariantBomSearcher {
  constructor(
    @inject(ProductRepository)
    private readonly products: ProductRepository,
    @inject(ProductMaterialsRepository)
    private readonly productMaterials: ProductMaterialsRepository,
    @inject(RawMaterialRepository)
    private readonly rawMaterials: RawMaterialRepository
  ) {}

  async search(variantId: string): Promise<VariantBom | null> {
    const [products, productMaterials, materials] = await Promise.all([
      this.products.getProductsWithVariants(),
      this.productMaterials.getProductMaterials(),
      this.rawMaterials.getRawMaterials(),
    ]);
    const product = products.find((p) =>
      p.variants.some((variant) => variant.id === variantId)
    );
    const variant = product?.variants.find(({ id }) => id === variantId);
    if (!product || !variant) return null;

    const bom =
      buildBillsOfMaterials(productMaterials, materials).get(variantId) ?? [];

    return {
      productName: product.name,
      variant: evaluateVariant(variant, bom),
      lines: bom.map((line) => ({
        materialId: line.material.id,
        name: line.material.name,
        quantityPerUnit: line.quantityPerUnit,
        cost: roundMoney(line.material.price * line.quantityPerUnit),
        stock: line.material.stock,
        needsReorder: needsReorder(line.material),
        unitsPossible: unitsFromLine(line),
      })),
    };
  }
}
