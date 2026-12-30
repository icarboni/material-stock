import { inject, injectable } from "inversify";
import type { Order } from "../../domain/order/order";
import {
  salesByPeriod,
  type PeriodSales,
} from "../../domain/order/order-calendar";
import type { VariantEconomics } from "../../domain/production/variant-economics";
import type { MaterialForecast } from "../../domain/purchasing/material-forecast";
import { trailingRanges } from "../../domain/sales/date-range";
import {
  itemsSold,
  salesByProduct,
  salesByVariant,
  type ProductSales,
} from "../../domain/sales/product-sales";
import { sumMoney } from "../../domain/shared/money";
import { ProductEconomicsSearcher } from "../catalog/product-economics-searcher";
import { forecastShop } from "../purchasing/forecast-searcher";
import { ShopSnapshotLoader } from "../shop/shop-snapshot-loader";

const WEEKS_SHOWN = 12;
const RECENT_ORDERS = 5;
const TOP_SELLERS = 5;

export interface DashboardSummary {
  last30Days: PeriodSales;
  previous30Days: PeriodSales;
  weeklySales: PeriodSales[];
  stockValue: number;
  materialCount: number;
  /** Unweighted mean across variants with a known cost, or null if none. */
  averageMarginRate: number | null;
  costedVariantCount: number;
  /** Products sold in the last 30 days, most units first. */
  topSellers: ProductSales[];
  /** Materials to order now or soon, most urgent first. */
  runningOut: MaterialForecast[];
  /** Variants with a bill of materials, fewest buildable units first. */
  buildCapacity: (VariantEconomics & { productName: string })[];
  recentOrders: Order[];
}

@injectable()
export class DashboardSummarySearcher {
  constructor(
    @inject(ShopSnapshotLoader)
    private readonly shop: ShopSnapshotLoader,
    @inject(ProductEconomicsSearcher)
    private readonly economics: ProductEconomicsSearcher
  ) {}

  async search(now: Date): Promise<DashboardSummary> {
    const [snapshot, products] = await Promise.all([
      this.shop.load(),
      this.economics.search(),
    ]);
    const { orders, materials, bills } = snapshot;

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
      topSellers: salesByProduct(
        salesByVariant(
          itemsSold(orders, trailingRanges(now, 30).current),
          snapshot.products,
          bills
        )
      )
        .filter(({ units }) => units > 0)
        .sort((a, b) => b.units - a.units)
        .slice(0, TOP_SELLERS),
      runningOut: forecastShop(snapshot, now).filter(({ status }) => status !== "ok"),
      buildCapacity: variants
        .filter((variant) => variant.capacity)
        .sort(
          (a, b) => (a.capacity?.units ?? 0) - (b.capacity?.units ?? 0)
        ),
      recentOrders: orders.slice(0, RECENT_ORDERS),
    };
  }
}
