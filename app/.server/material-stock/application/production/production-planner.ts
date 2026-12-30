import { inject, injectable } from "inversify";
import { ProductMaterialsRepository } from "../../domain/product-materials/product-materials-repository";
import { ProductRepository } from "../../domain/product/product-repository";
import { buildBillsOfMaterials } from "../../domain/production/bill-of-materials";
import {
  planProduction,
  type MaterialRequirement,
  type ProductionPlan,
} from "../../domain/production/production-plan";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import { latestSupplierByMaterial } from "../../domain/supplier-order/supplier-order";
import { SupplierOrderRepository } from "../../domain/supplier-order/supplier-order-repository";

/** Quantity to build, by variant id. */
export type ProductionDemand = Map<string, number>;

export interface SourcedProductionPlan extends ProductionPlan {
  requirements: (MaterialRequirement & {
    /** Who the material was last bought from, if anyone. */
    supplier: string | null;
  })[];
}

const QUANTITY_PATTERN = /^\d{1,4}$/;

/** Reads quantities from a query string, ignoring anything that is not 1-9999. */
export function parseDemand(
  entries: Iterable<[string, string]>
): ProductionDemand {
  const demand: ProductionDemand = new Map();
  for (const [variantId, value] of entries) {
    if (!QUANTITY_PATTERN.test(value)) continue;
    const quantity = Number(value);
    if (quantity > 0) demand.set(variantId, quantity);
  }
  return demand;
}

@injectable()
export class ProductionPlanner {
  constructor(
    @inject(ProductRepository)
    private readonly products: ProductRepository,
    @inject(ProductMaterialsRepository)
    private readonly productMaterials: ProductMaterialsRepository,
    @inject(RawMaterialRepository)
    private readonly rawMaterials: RawMaterialRepository,
    @inject(SupplierOrderRepository)
    private readonly supplierOrders: SupplierOrderRepository
  ) {}

  async plan(demand: ProductionDemand): Promise<SourcedProductionPlan> {
    const [products, productMaterials, materials, supplierOrders] =
      await Promise.all([
        this.products.getProductsWithVariants(),
        this.productMaterials.getProductMaterials(),
        this.rawMaterials.getRawMaterials(),
        this.supplierOrders.getSupplierOrders(),
      ]);
    const bills = buildBillsOfMaterials(productMaterials, materials);
    const suppliers = latestSupplierByMaterial(supplierOrders);

    const plan = planProduction(
      products
        .flatMap((product) => product.variants)
        .map((variant) => ({
          variant,
          quantity: demand.get(variant.id) ?? 0,
          bom: bills.get(variant.id) ?? [],
        }))
    );

    return {
      ...plan,
      requirements: plan.requirements.map((requirement) => ({
        ...requirement,
        supplier: suppliers.get(requirement.materialId) ?? null,
      })),
    };
  }
}
