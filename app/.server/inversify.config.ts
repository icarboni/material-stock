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
import { OrderFetcher } from "./material-stock/application/order/fetch-orders";
import {
  OrderRepository,
  ShopifyOrderLabelsRepository,
  ShopifyOrderRepository,
} from "./material-stock/domain/order/order-repository";
import { ShopifyOrderGraphRepository } from "./material-stock/infrastructure/adapters/orders/shopify-order-repository";
import { ShopifyOrderLabelsGraphRepository } from "./material-stock/infrastructure/adapters/orders/shopify-order-labels-repository";

import { CalendarRepository, ShopifyCalendarRepository } from "./material-stock/domain/calendar/calendar-repository";
import { PrismaCalendarRepository } from "./material-stock/infrastructure/database/repositories/calendar/prisma-calendar-repository";
import { CalendarService } from "./material-stock/application/calendar/calendar-service";
import { OrderLabelsSearcher } from "./material-stock/application/order/order-label-searcher";
import { PrismaOrderRepository } from "./material-stock/infrastructure/database/repositories/order/prisma-order-repository";
import { ShopifyCalendarGraphRepository } from "./material-stock/infrastructure/adapters/calendars/shopify-calendar-repository";
import { CalendarFetcher } from "./material-stock/application/calendar/fetch-calendars";
import { CalendarsByOrderSearcher } from "./material-stock/application/order/calendar-by-order-searcher";
import { CalendarExpenseService } from "./material-stock/application/calendar-expense/calendar-expense-service";
import { PrismaCalendarExpenseRepository } from "./material-stock/infrastructure/database/repositories/calendar-expense/prisma-calendar-expense-repository";
import { CalendarExpenseRepository } from "./material-stock/domain/calendar-expense/calendar-expense-repository";

const container = new Container();

container.bind(ProductRepository).to(PrismaProductRepository);
container.bind(CategoryRepository).to(PrismaCategoryRepository);
container.bind(ShopifyProductRepository).to(ShopifyGraphRepository);
container.bind(RawMaterialRepository).to(PrismaRawMaterialRepository);
container.bind(VariantRepository).to(PrismaVariantRepository);
container.bind(ShopifyCalendarRepository).to(ShopifyCalendarGraphRepository)

container.bind(ProductSearcher).toSelf();
container.bind(ProductWithVariantsSearcher).toSelf();

container.bind(RawMaterialSearcher).toSelf();
container.bind(RawMaterialCreator).toSelf();

container.bind(CategorySearcher).toSelf();
container.bind(CalendarsByOrderSearcher).toSelf();

container.bind(ShopifyOrderRepository).to(ShopifyOrderGraphRepository);
container.bind(OrderRepository).to(PrismaOrderRepository);
container
  .bind(ShopifyOrderLabelsRepository)
  .to(ShopifyOrderLabelsGraphRepository);
container.bind(OrderSearcher).toSelf();
container.bind(OrderFetcher).toSelf();
container.bind(OrderLabelsSearcher).toSelf();

container.bind(CalendarRepository).to(PrismaCalendarRepository);
container.bind(CalendarService).toSelf();
container.bind(CalendarFetcher).toSelf();

container.bind(CalendarExpenseService).toSelf();
container.bind(CalendarExpenseRepository).to(PrismaCalendarExpenseRepository);

export { container };
