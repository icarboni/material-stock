import type { ProductWithVariants } from "./product";

export abstract class ProductRepository {
  abstract getProductsWithVariants(): Promise<ProductWithVariants[]>;
  /** Creates or updates each product and variant. Never deletes. */
  abstract saveProducts(products: ProductWithVariants[]): Promise<void>;
}
