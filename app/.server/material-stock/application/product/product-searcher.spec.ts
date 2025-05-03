import { beforeEach, describe, expect, it } from "vitest";

import { ProductMother } from "../../infrastructure/database/repositories/product/testing/product-mother";
import { ProductSearcher } from "./product-searcher";
import { ProductRepository } from "../../domain/product/product-repository";
import { InMemoryProductRepository } from "../../infrastructure/database/repositories/product/testing/in-memory-product-repository";

describe("ProductSearcher", () => {
  let productRepository: ProductRepository;
  let productSearcher: ProductSearcher;

  const products = Array.from({ length: 5 }, () => ProductMother.random());

  beforeEach(() => {
    productRepository = new InMemoryProductRepository(products);
    productSearcher = new ProductSearcher(productRepository);
  });

  it("should be defined", () => {
    expect(productSearcher).toBeDefined();
  });

  it("should return all products", async () => {
    const result = await productSearcher.search();

    expect(result).toEqual(products);
    expect(result.length).toBe(products.length);
  });

  it("should return empty array when no products are found", async () => {
    productRepository = new InMemoryProductRepository([]);
    productSearcher = new ProductSearcher(productRepository);

    const result = await productSearcher.search();

    expect(result).toEqual([]);
    expect(result.length).toBe(0);
  });
});
