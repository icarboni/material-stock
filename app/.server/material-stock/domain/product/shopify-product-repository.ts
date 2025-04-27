import type { Session } from "@shopify/shopify-api";
import type { ProductsArray } from "./product";

export abstract class ShopifyProductRepository {
  abstract getProducts(session: Session): Promise<ProductsArray>;
}
