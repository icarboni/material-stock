import { faker } from "@faker-js/faker";

import {
  ProductSchema,
  type Product,
} from "~/.server/material-stock/domain/product/product";

export class ProductMother {
  static random(): Product {
    return ProductSchema.parse({
      id: faker.string.uuid(),
      name: faker.commerce.productName(),
      price: parseFloat(faker.commerce.price()),
      createdAt: faker.date.recent().toISOString(),
      updatedAt: faker.date.recent().toISOString(),
    });
  }

  static randomForProductId(productId: string): Product {
    return ProductSchema.parse({
      id: productId,
      name: faker.commerce.productName(),
      price: parseFloat(faker.commerce.price()),
      createdAt: faker.date.recent().toISOString(),
      updatedAt: faker.date.recent().toISOString(),
    });
  }
}
