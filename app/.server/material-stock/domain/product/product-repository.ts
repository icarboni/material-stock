import type { Product } from "./product";
import type { ProductWithVariants } from "./product-with-variants";

export abstract class ProductRepository {
    abstract getProducts(): Promise<Product[]>;
    abstract getProductsWithVariants(): Promise<ProductWithVariants[]>;
    abstract getProductById(id: string): Promise<Product>;
    abstract createProduct(product: Product): Promise<Product>;
    abstract updateProduct(product: Product): Promise<Product>;
    abstract deleteProduct(id: string): Promise<void>;
    abstract productExists(id: string): Promise<boolean>;
}