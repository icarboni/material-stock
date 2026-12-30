import { inject, injectable } from "inversify";
import type { Order } from "../../domain/order/order";
import { OrderRepository } from "../../domain/order/order-repository";
import { ProductMaterialsRepository } from "../../domain/product-materials/product-materials-repository";
import type { ProductWithVariants } from "../../domain/product/product";
import { ProductRepository } from "../../domain/product/product-repository";
import {
  buildBillsOfMaterials,
  type BomLine,
} from "../../domain/production/bill-of-materials";
import type { RawMaterial } from "../../domain/raw-material/raw-material";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";

export interface ShopSnapshot {
  /** Newest first. */
  orders: Order[];
  products: ProductWithVariants[];
  materials: RawMaterial[];
  /** Materials in one unit, by variant id. */
  bills: Map<string, BomLine[]>;
}

/** Loads what every sales calculation needs, once per request. */
@injectable()
export class ShopSnapshotLoader {
  constructor(
    @inject(OrderRepository)
    private readonly orders: OrderRepository,
    @inject(ProductRepository)
    private readonly products: ProductRepository,
    @inject(ProductMaterialsRepository)
    private readonly productMaterials: ProductMaterialsRepository,
    @inject(RawMaterialRepository)
    private readonly rawMaterials: RawMaterialRepository
  ) {}

  async load(): Promise<ShopSnapshot> {
    const [orders, products, productMaterials, materials] = await Promise.all([
      this.orders.getOrders(),
      this.products.getProductsWithVariants(),
      this.productMaterials.getProductMaterials(),
      this.rawMaterials.getRawMaterials(),
    ]);
    return {
      orders,
      products,
      materials,
      bills: buildBillsOfMaterials(productMaterials, materials),
    };
  }
}
