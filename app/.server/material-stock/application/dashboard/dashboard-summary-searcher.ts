import { inject, injectable } from "inversify";
import type { Order } from "../../domain/order/order";
import {
  salesByPeriod,
  type PeriodSales,
} from "../../domain/order/order-calendar";
import { OrderRepository } from "../../domain/order/order-repository";
import type { VariantEconomics } from "../../domain/production/variant-economics";
import { sumMoney } from "../../domain/shared/money";
import { ProductEconomicsSearcher } from "../catalog/product-economics-searcher";
import {
  RawMaterialSearcher,
  type RawMaterialListItem,
} from "../raw-material/raw-material-searcher";

const WEEKS_SHOWN = 12;
const RECENT_ORDERS = 5;

export interface DashboardSummary {
  last30Days: PeriodSales;
  previous30Days: PeriodSales;
  weeklySales: PeriodSales[];
  stockValue: number;
  materialCount: number;
  /** Unweighted mean across variants with a known cost, or null if none. */
  averageMarginRate: number | null;
  costedVariantCount: number;
  /** Most urgent first: lowest stock relative to the reorder point. */
  materialsToReorder: RawMaterialListItem[];
  /** Variants with a bill of materials, fewest buildable units first. */
  buildCapacity: (VariantEconomics & { productName: string })[];
  recentOrders: Order[];
}

@injectable()
export class DashboardSummarySearcher {
  constructor(
    @inject(OrderRepository)
    private readonly orders: OrderRepository,
    @inject(ProductEconomicsSearcher)
    private readonly economics: ProductEconomicsSearcher,
    @inject(RawMaterialSearcher)
    private readonly materials: RawMaterialSearcher
  ) {}

  async search(now: Date): Promise<DashboardSummary> {
    const [orders, products, materials] = await Promise.all([
      this.orders.getOrders(),
      this.economics.search(),
      this.materials.search(),
    ]);

    const [previous30Days, last30Days] = salesByPeriod(orders, now, {
      periods: 2,
      days: 30,
    });
    const variants = products.flatMap((product) =>
      product.variants.map((variant) => ({
        ...variant,
        productName: product.name,
      }))
    );
    const marginRates = variants.flatMap(({ costing }) =>
      costing?.marginRate == null ? [] : [costing.marginRate]
    );

    return {
      last30Days,
      previous30Days,
      weeklySales: salesByPeriod(orders, now, { periods: WEEKS_SHOWN, days: 7 }),
      stockValue: sumMoney(materials.map((m) => m.stock * m.price)),
      materialCount: materials.length,
      averageMarginRate: marginRates.length
        ? marginRates.reduce((sum, rate) => sum + rate, 0) / marginRates.length
        : null,
      costedVariantCount: marginRates.length,
      materialsToReorder: materials
        .filter((material) => material.needsReorder)
        .sort((a, b) => stockLevel(a) - stockLevel(b)),
      buildCapacity: variants
        .filter((variant) => variant.capacity)
        .sort(
          (a, b) => (a.capacity?.units ?? 0) - (b.capacity?.units ?? 0)
        ),
      recentOrders: orders.slice(0, RECENT_ORDERS),
    };
  }
}

function stockLevel({ stock, reorderPoint }: RawMaterialListItem): number {
  return stock / Math.max(1, reorderPoint);
}
