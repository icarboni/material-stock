import { Container } from "inversify";
import { ProductRepository } from "./material-stock/domain/product/product-repository";
import { CategoryRepository } from "./material-stock/domain/category/category-repository";
import { ShopifyGraphRepository } from "./material-stock/infrastructure/adapters/products/shopify-product-repository";
import { PrismaProductRepository } from "./material-stock/infrastructure/database/repositories/product/prisma-product-repository";
import { PrismaCategoryRepository } from "./material-stock/infrastructure/database/repositories/category/prisma-category-repository";
import { ShopifyProductRepository } from "./material-stock/domain/product/shopify-product-repository";
import { RawMaterialRepository } from "./material-stock/domain/raw-material/raw-material-repository";
import { PrismaRawMaterialRepository } from "./material-stock/infrastructure/database/repositories/raw-material/prisma-raw-material-repository";
import { RawMaterialCreator } from "./material-stock/application/raw-material/material-creator";
import { RawMaterialSearcher } from "./material-stock/application/raw-material/material-searcher";
import { ProductSearcher } from "./material-stock/application/product/product-searcher";
import { CategorySearcher } from "./material-stock/application/category/category-searcher";
import { ProductWithVariantsSearcher } from "./material-stock/application/product/product-with-variant-searcher";
import { VariantRepository } from "./material-stock/domain/variant/variant-repository";
import { PrismaVariantRepository } from "./material-stock/infrastructure/database/repositories/variant/prisma-variant-repository";
import { OrderSearcher } from "./material-stock/application/order/order-searcher";
import { ShopifyOrderRepository } from "./material-stock/domain/order/order-repository";
import { ShopifyOrderGraphRepository } from "./material-stock/infrastructure/adapters/orders/shopify-order-repository";
import { CalendarRepository } from "./material-stock/domain/calendar/calendar-repository";
import { PrismaCalendarRepository } from "./material-stock/infrastructure/database/repositories/calendar/prisma-calendar-repository";
import { CalendarService } from "./material-stock/application/calendar/calendar-service";

const container = new Container();

container.bind(ProductRepository).to(PrismaProductRepository);
container.bind(CategoryRepository).to(PrismaCategoryRepository);
container.bind(ShopifyProductRepository).to(ShopifyGraphRepository);
container.bind(RawMaterialRepository).to(PrismaRawMaterialRepository);
container.bind(VariantRepository).to(PrismaVariantRepository);

container.bind(ProductSearcher).toSelf();
container.bind(ProductWithVariantsSearcher).toSelf();

container.bind(RawMaterialSearcher).toSelf();
container.bind(RawMaterialCreator).toSelf();

container.bind(CategorySearcher).toSelf();

container.bind(ShopifyOrderRepository).to(ShopifyOrderGraphRepository);
container.bind(OrderSearcher).toSelf();

container.bind(CalendarRepository).to(PrismaCalendarRepository);
container.bind(CalendarService).toSelf();

export { container };
