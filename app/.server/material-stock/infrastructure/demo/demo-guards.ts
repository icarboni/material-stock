import type { Order } from "../../domain/order/order";
import type { OrderRepository } from "../../domain/order/order-repository";
import type { ProductWithVariants } from "../../domain/product/product";
import type { ProductRepository } from "../../domain/product/product-repository";
import type { RawMaterial } from "../../domain/raw-material/raw-material";
import type { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import {
  ReadOnlyModeError,
  ShopifyDisabledError,
} from "../../domain/shared/errors";
import type {
  ShopCatalogGateway,
  ShopOrderGateway,
} from "../../domain/shop/shop-gateways";

// Bound in demo mode only. The rules hold for every caller, so a new route
// cannot forget them.

export class ReadOnlyRawMaterialRepository implements RawMaterialRepository {
  constructor(private readonly inner: RawMaterialRepository) {}

  getRawMaterials(): Promise<RawMaterial[]> {
    return this.inner.getRawMaterials();
  }

  async createRawMaterial(): Promise<RawMaterial> {
    throw new ReadOnlyModeError();
  }

  async updateStockSettings(): Promise<RawMaterial | null> {
    throw new ReadOnlyModeError();
  }
}

export class ReadOnlyProductRepository implements ProductRepository {
  constructor(private readonly inner: ProductRepository) {}

  getProductsWithVariants(): Promise<ProductWithVariants[]> {
    return this.inner.getProductsWithVariants();
  }

  async saveProducts(): Promise<void> {
    throw new ReadOnlyModeError();
  }
}

export class ReadOnlyOrderRepository implements OrderRepository {
  constructor(private readonly inner: OrderRepository) {}

  getOrders(): Promise<Order[]> {
    return this.inner.getOrders();
  }

  async saveOrders(): Promise<number> {
    throw new ReadOnlyModeError();
  }
}

export class DisabledShopGateway
  implements ShopCatalogGateway, ShopOrderGateway
{
  async fetchProducts(): Promise<ProductWithVariants[]> {
    throw new ShopifyDisabledError();
  }

  async fetchOrders(): Promise<Order[]> {
    throw new ShopifyDisabledError();
  }
}
