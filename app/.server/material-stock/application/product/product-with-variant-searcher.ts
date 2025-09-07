import { inject, injectable } from "inversify";
import { ProductRepository } from "../../domain/product/product-repository";
import type { Product } from "../../domain/product/product";

@injectable()
export class ProductWithVariantsSearcher {
  constructor(
    @inject(ProductRepository)
    private readonly productRepository: ProductRepository
  ) {}

  async search(): Promise<Product[]> {
    const products = await this.productRepository.getProductsWithVariants();
    return products;
  }
}
