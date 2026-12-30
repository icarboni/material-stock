import type { Category } from "../../domain/category/category";
import type { CategoryRepository } from "../../domain/category/category-repository";
import type { Order } from "../../domain/order/order";
import type { OrderRepository } from "../../domain/order/order-repository";
import type { ProductMaterials } from "../../domain/product-materials/product-materials";
import type { ProductMaterialsRepository } from "../../domain/product-materials/product-materials-repository";
import type { ProductWithVariants } from "../../domain/product/product";
import type { ProductRepository } from "../../domain/product/product-repository";
import type {
  RawMaterial,
  StockSettings,
} from "../../domain/raw-material/raw-material";
import type { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import type { SupplierOrder } from "../../domain/supplier-order/supplier-order";
import type { SupplierOrderRepository } from "../../domain/supplier-order/supplier-order-repository";

// Used by the demo and by the tests, so the demo runs on tested code.

export class InMemoryCategoryRepository implements CategoryRepository {
  constructor(private readonly categories: Category[] = []) {}

  async getCategories(): Promise<Category[]> {
    return [...this.categories];
  }
}

export class InMemoryRawMaterialRepository implements RawMaterialRepository {
  private readonly materials: RawMaterial[];

  constructor(materials: RawMaterial[] = []) {
    this.materials = [...materials];
  }

  async getRawMaterials(): Promise<RawMaterial[]> {
    return [...this.materials];
  }

  async createRawMaterial(rawMaterial: RawMaterial): Promise<RawMaterial> {
    this.materials.push(rawMaterial);
    return rawMaterial;
  }

  async updateStockSettings(
    id: string,
    settings: StockSettings
  ): Promise<RawMaterial | null> {
    const index = this.materials.findIndex((material) => material.id === id);
    if (index === -1) return null;
    const updated = { ...this.materials[index], ...settings, updatedAt: new Date() };
    this.materials[index] = updated;
    return updated;
  }
}

export class InMemoryProductRepository implements ProductRepository {
  private readonly products: Map<string, ProductWithVariants>;

  constructor(products: ProductWithVariants[] = []) {
    this.products = new Map(products.map((product) => [product.id, product]));
  }

  async getProductsWithVariants(): Promise<ProductWithVariants[]> {
    return [...this.products.values()];
  }

  async saveProducts(products: ProductWithVariants[]): Promise<void> {
    for (const product of products) this.products.set(product.id, product);
  }
}

export class InMemoryProductMaterialsRepository
  implements ProductMaterialsRepository
{
  constructor(private readonly productMaterials: ProductMaterials[] = []) {}

  async getProductMaterials(): Promise<ProductMaterials[]> {
    return [...this.productMaterials];
  }
}

export class InMemorySupplierOrderRepository
  implements SupplierOrderRepository
{
  constructor(private readonly supplierOrders: SupplierOrder[] = []) {}

  async getSupplierOrders(): Promise<SupplierOrder[]> {
    return [...this.supplierOrders];
  }
}

export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders: Map<string, Order>;

  constructor(orders: Order[] = []) {
    this.orders = new Map(orders.map((order) => [order.id, order]));
  }

  async getOrders(): Promise<Order[]> {
    return [...this.orders.values()].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async saveOrders(orders: Order[]): Promise<number> {
    const sizeBefore = this.orders.size;
    for (const order of orders) this.orders.set(order.id, order);
    return this.orders.size - sizeBefore;
  }
}
