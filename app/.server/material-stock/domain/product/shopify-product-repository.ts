import type { Product } from "./product";

export abstract class ShopifyProductRepository {
    abstract getProducts(): Promise<Product[]>;
}