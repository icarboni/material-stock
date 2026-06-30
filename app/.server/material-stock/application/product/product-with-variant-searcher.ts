import { inject, injectable } from "inversify";
import { ProductRepository } from "../../domain/product/product-repository";
import type { ProductWithVariants } from "../../domain/product/product-with-variants";

@injectable()
export class ProductWithVariantsSearcher {
  constructor(
    @inject(ProductRepository)
    private readonly productRepository: ProductRepository
  ) {}

  async search(): Promise<ProductWithVariants[]> {
    const products = await this.productRepository.getProductsWithVariants();
    return products;
  }
}
