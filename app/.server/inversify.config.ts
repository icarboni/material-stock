import "reflect-metadata";
import { Container } from "inversify";
import { config, type AppConfig } from "./config";
import { SalesAnalyst } from "./material-stock/application/analytics/sales-analyst";
import { CatalogSyncer } from "./material-stock/application/catalog/catalog-syncer";
import { ProductDetailSearcher } from "./material-stock/application/catalog/product-detail-searcher";
import { ProductEconomicsSearcher } from "./material-stock/application/catalog/product-economics-searcher";
import { VariantBomSearcher } from "./material-stock/application/catalog/variant-bom-searcher";
import { CategorySearcher } from "./material-stock/application/category/category-searcher";
import { DashboardSummarySearcher } from "./material-stock/application/dashboard/dashboard-summary-searcher";
import { TableExporter } from "./material-stock/application/export/table-exporter";
import { OrderSearcher } from "./material-stock/application/order/order-searcher";
import { OrderSyncer } from "./material-stock/application/order/order-syncer";
import { ProductionPlanner } from "./material-stock/application/production/production-planner";
import { RecentDemandSearcher } from "./material-stock/application/production/recent-demand-searcher";
import { ForecastSearcher } from "./material-stock/application/purchasing/forecast-searcher";
import { PurchasingSearcher } from "./material-stock/application/purchasing/purchasing-searcher";
import { RawMaterialCreator } from "./material-stock/application/raw-material/raw-material-creator";
import { RawMaterialSearcher } from "./material-stock/application/raw-material/raw-material-searcher";
import { StockUpdater } from "./material-stock/application/raw-material/stock-updater";
import { SearchIndexBuilder } from "./material-stock/application/search/search-index-builder";
import { ShopSnapshotLoader } from "./material-stock/application/shop/shop-snapshot-loader";
import { CategoryRepository } from "./material-stock/domain/category/category-repository";
import { OrderRepository } from "./material-stock/domain/order/order-repository";
import { ProductMaterialsRepository } from "./material-stock/domain/product-materials/product-materials-repository";
import { ProductRepository } from "./material-stock/domain/product/product-repository";
import { RawMaterialRepository } from "./material-stock/domain/raw-material/raw-material-repository";
import {
  ShopCatalogGateway,
  ShopOrderGateway,
} from "./material-stock/domain/shop/shop-gateways";
import { SupplierOrderRepository } from "./material-stock/domain/supplier-order/supplier-order-repository";
import { PrismaCategoryRepository } from "./material-stock/infrastructure/database/repositories/prisma-category-repository";
import { PrismaOrderRepository } from "./material-stock/infrastructure/database/repositories/prisma-order-repository";
import { PrismaProductMaterialsRepository } from "./material-stock/infrastructure/database/repositories/prisma-product-materials-repository";
import { PrismaProductRepository } from "./material-stock/infrastructure/database/repositories/prisma-product-repository";
import { PrismaRawMaterialRepository } from "./material-stock/infrastructure/database/repositories/prisma-raw-material-repository";
import { PrismaSupplierOrderRepository } from "./material-stock/infrastructure/database/repositories/prisma-supplier-order-repository";
import { createDemoDataset } from "./material-stock/infrastructure/demo/demo-dataset";
import {
  DisabledShopGateway,
  ReadOnlyOrderRepository,
  ReadOnlyProductRepository,
  ReadOnlyRawMaterialRepository,
} from "./material-stock/infrastructure/demo/demo-guards";
import { DemoOrderRepository } from "./material-stock/infrastructure/demo/demo-order-repository";
import {
  InMemoryCategoryRepository,
  InMemoryProductMaterialsRepository,
  InMemoryProductRepository,
  InMemoryRawMaterialRepository,
  InMemorySupplierOrderRepository,
} from "./material-stock/infrastructure/in-memory/in-memory-repositories";
import { ShopifyCatalogGateway } from "./material-stock/infrastructure/shopify/shopify-catalog-gateway";
import { ShopifyOrderGateway } from "./material-stock/infrastructure/shopify/shopify-order-gateway";

interface Repositories {
  categories: CategoryRepository;
  orders: OrderRepository;
  productMaterials: ProductMaterialsRepository;
  products: ProductRepository;
  rawMaterials: RawMaterialRepository;
  supplierOrders: SupplierOrderRepository;
}

function createPostgresRepositories(): Repositories {
  return {
    categories: new PrismaCategoryRepository(),
    orders: new PrismaOrderRepository(),
    productMaterials: new PrismaProductMaterialsRepository(),
    products: new PrismaProductRepository(),
    rawMaterials: new PrismaRawMaterialRepository(),
    supplierOrders: new PrismaSupplierOrderRepository(),
  };
}

function createInMemoryRepositories(): Repositories {
  const data = createDemoDataset(new Date());
  return {
    categories: new InMemoryCategoryRepository(data.categories),
    orders: new DemoOrderRepository(),
    productMaterials: new InMemoryProductMaterialsRepository(data.productMaterials),
    products: new InMemoryProductRepository(data.products),
    rawMaterials: new InMemoryRawMaterialRepository(data.rawMaterials),
    supplierOrders: new InMemorySupplierOrderRepository(data.supplierOrders),
  };
}

function makeReadOnly(repositories: Repositories): Repositories {
  return {
    ...repositories,
    orders: new ReadOnlyOrderRepository(repositories.orders),
    products: new ReadOnlyProductRepository(repositories.products),
    rawMaterials: new ReadOnlyRawMaterialRepository(repositories.rawMaterials),
  };
}

/** The composition root: the only place that picks implementations. */
export function createContainer({
  demoMode,
  dataSource,
}: Pick<AppConfig, "demoMode" | "dataSource">): Container {
  const container = new Container();

  const stored =
    dataSource === "memory"
      ? createInMemoryRepositories()
      : createPostgresRepositories();
  const repositories = demoMode ? makeReadOnly(stored) : stored;

  container.bind(CategoryRepository).toConstantValue(repositories.categories);
  container.bind(OrderRepository).toConstantValue(repositories.orders);
  container
    .bind(ProductMaterialsRepository)
    .toConstantValue(repositories.productMaterials);
  container.bind(ProductRepository).toConstantValue(repositories.products);
  container.bind(RawMaterialRepository).toConstantValue(repositories.rawMaterials);
  container
    .bind(SupplierOrderRepository)
    .toConstantValue(repositories.supplierOrders);

  container
    .bind(ShopCatalogGateway)
    .toConstantValue(
      demoMode ? new DisabledShopGateway() : new ShopifyCatalogGateway()
    );
  container
    .bind(ShopOrderGateway)
    .toConstantValue(
      demoMode ? new DisabledShopGateway() : new ShopifyOrderGateway()
    );

  container.bind(CatalogSyncer).toSelf();
  container.bind(CategorySearcher).toSelf();
  container.bind(DashboardSummarySearcher).toSelf();
  container.bind(ForecastSearcher).toSelf();
  container.bind(OrderSearcher).toSelf();
  container.bind(OrderSyncer).toSelf();
  container.bind(ProductDetailSearcher).toSelf();
  container.bind(ProductEconomicsSearcher).toSelf();
  container.bind(ProductionPlanner).toSelf();
  container.bind(PurchasingSearcher).toSelf();
  container.bind(RawMaterialCreator).toSelf();
  container.bind(RawMaterialSearcher).toSelf();
  container.bind(RecentDemandSearcher).toSelf();
  container.bind(SalesAnalyst).toSelf();
  container.bind(SearchIndexBuilder).toSelf();
  container.bind(ShopSnapshotLoader).toSelf();
  container.bind(StockUpdater).toSelf();
  container.bind(TableExporter).toSelf();
  container.bind(VariantBomSearcher).toSelf();

  return container;
}

export const container = createContainer(config);
