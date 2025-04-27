import { Container } from "inversify";
import { ProductRepository } from "./material-stock/domain/product/product-repository";
import { CategoryRepository } from "./material-stock/domain/category/category-repository";
import { ShopifyGraphRepository } from "./material-stock/infrastructure/adapters/products/shopify-product-repository";
import { PrismaProductRepository } from "./material-stock/infrastructure/database/repositories/product/prisma-product-repository";
import { PrismaCategoryRepository } from "./material-stock/infrastructure/database/repositories/category/prisma-category-repository";
import { ShopifyProductRepository } from "./material-stock/domain/product/shopify-product-repository";

const container = new Container();

container.bind(ProductRepository).to(PrismaProductRepository);
container.bind(CategoryRepository).to(PrismaCategoryRepository);
container.bind(ShopifyProductRepository).to(ShopifyGraphRepository);

export { container };
