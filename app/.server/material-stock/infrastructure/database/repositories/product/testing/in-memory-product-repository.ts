import type { Product } from "~/.server/material-stock/domain/product/product";
import type { ProductRepository } from "~/.server/material-stock/domain/product/product-repository";
import type { ProductWithVariants } from "~/.server/material-stock/domain/product/product-with-variants";

export class InMemoryProductRepository implements ProductRepository {
  protected items: Product[];

  constructor(items: Product[] = []) {
    this.items = items;
  }

  getProducts(): Promise<Product[]> {
    return Promise.resolve(this.items);
  }

  getProductsWithVariants(): Promise<ProductWithVariants[]> {
    return Promise.resolve(
      this.items.map((item) => ({ ...item, variants: [] }))
    );
  }

  getProductById(id: string): Promise<Product> {
    const product = this.items.find((item) => item.id === id);
    if (!product) {
      throw new Error(`Product with id ${id} not found`);
    }

    return Promise.resolve(product);
  }

  createProduct(product: Product): Promise<Product> {
    this.items.push(product);
    return Promise.resolve(product);
  }

  updateProduct(product: Product): Promise<Product> {
    const index = this.items.findIndex((item) => item.id === product.id);
    if (index === -1) {
      throw new Error(`Product with id ${product.id} not found`);
    }

    this.items[index] = product;
    return Promise.resolve(product);
  }

  deleteProduct(id: string): Promise<void> {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error(`Product with id ${id} not found`);
    }

    this.items.splice(index, 1);
    return Promise.resolve();
  }

  productExists(id: string): Promise<boolean> {
    const exists = this.items.some((item) => item.id === id);
    return Promise.resolve(exists);
  }
}
