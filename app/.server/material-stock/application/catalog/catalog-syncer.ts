import { inject, injectable } from "inversify";
import { ProductRepository } from "../../domain/product/product-repository";
import type { ShopConnection } from "../../domain/shop/shop-connection";
import { ShopCatalogGateway } from "../../domain/shop/shop-gateways";

/** Copies products and variants from the shop. Returns how many products. */
@injectable()
export class CatalogSyncer {
  constructor(
    @inject(ShopCatalogGateway)
    private readonly shop: ShopCatalogGateway,
    @inject(ProductRepository)
    private readonly products: ProductRepository
  ) {}

  async sync(connection: ShopConnection): Promise<number> {
    const products = await this.shop.fetchProducts(connection);
    await this.products.saveProducts(products);
    return products.length;
  }
}
