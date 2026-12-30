import { inject, injectable } from "inversify";
import { isSale, type Order } from "../../domain/order/order";
import {
  splitRange,
  isWithin,
  trailingRanges,
  type DateRange,
} from "../../domain/sales/date-range";
import {
  changeBetween,
  itemsSold,
  revenueOf,
  salesByProduct,
  salesByVariant,
  shareOfSales,
  slowMovers,
  unitsOf,
  type ProductSales,
  type SalesShare,
  type SlowMover,
  type SoldItem,
  type VariantSales,
} from "../../domain/sales/product-sales";
import { sumMoney } from "../../domain/shared/money";
import { ShopSnapshotLoader, type ShopSnapshot } from "../shop/shop-snapshot-loader";

/** Periods to choose from, and into how many points each is drawn. */
const POINTS_BY_PERIOD = { 30: 30, 90: 15, 365: 12 } as const;
export type PeriodDays = keyof typeof POINTS_BY_PERIOD;
export const PERIODS: PeriodDays[] = [30, 90, 365];

const SHARES_SHOWN = 5;

export function parsePeriod(value: string | null): PeriodDays {
  return PERIODS.find((days) => String(days) === value) ?? 30;
}

export interface TrendPoint extends DateRange {
  revenue: number;
  units: number;
}

export interface SalesTotals {
  revenue: number;
  units: number;
  orderCount: number;
  /** Profit after materials of everything whose cost is known. */
  profit: number;
  /** Revenue of products without a bill of materials, so not in `profit`. */
  revenueWithoutCost: number;
}

export interface SalesAnalysis {
  period: PeriodDays;
  totals: SalesTotals;
  /** Null when sales do not go back far enough for a fair comparison. */
  change: { revenue: number | null; units: number | null; profit: number | null } | null;
  trend: { current: TrendPoint[]; previous: TrendPoint[] | null };
  products: ProductSales[];
  variants: VariantSales[];
  shares: SalesShare[];
  slowMovers: SlowMover[];
  /** Sales stored before the app kept products, which a new sync completes. */
  ordersWithoutItems: number;
}

@injectable()
export class SalesAnalyst {
  constructor(
    @inject(ShopSnapshotLoader)
    private readonly shop: ShopSnapshotLoader
  ) {}

  async analyse(period: PeriodDays, now: Date): Promise<SalesAnalysis> {
    const snapshot = await this.shop.load();
    const { orders, products } = snapshot;
    const { current, previous } = trailingRanges(now, period);
    const allSold = itemsSold(orders);
    const variants = variantSales(snapshot, allSold, current);
    const byProduct = salesByProduct(variants);
    const totals = totalsOf(orders, variants, current);

    const canCompare = allSold.some(({ soldAt }) => soldAt <= previous.start);
    const before =
      canCompare &&
      totalsOf(orders, variantSales(snapshot, allSold, previous), previous);

    return {
      period,
      totals,
      change: before
        ? {
            revenue: changeBetween(totals.revenue, before.revenue),
            units: changeBetween(totals.units, before.units),
            profit: changeBetween(totals.profit, before.profit),
          }
        : null,
      trend: {
        current: salesTrend(allSold, current, POINTS_BY_PERIOD[period]),
        previous: before
          ? salesTrend(allSold, previous, POINTS_BY_PERIOD[period])
          : null,
      },
      products: byProduct,
      variants,
      shares: shareOfSales(byProduct, SHARES_SHOWN),
      slowMovers: slowMovers(variants, products, allSold, current),
      ordersWithoutItems: orders.filter(
        (order) => isSale(order) && order.items.length === 0
      ).length,
    };
  }
}

export function salesTrend(
  sold: SoldItem[],
  range: DateRange,
  points: number
): TrendPoint[] {
  return splitRange(range, points).map((part) => {
    const items = within(sold, part);
    return { ...part, revenue: revenueOf(items), units: unitsOf(items) };
  });
}

function within(sold: SoldItem[], range: DateRange): SoldItem[] {
  return sold.filter(({ soldAt }) => isWithin(soldAt, range));
}

function variantSales(
  { products, bills }: ShopSnapshot,
  sold: SoldItem[],
  range: DateRange
): VariantSales[] {
  return salesByVariant(within(sold, range), products, bills);
}

function totalsOf(
  orders: Order[],
  variants: VariantSales[],
  range: DateRange
): SalesTotals {
  return {
    revenue: sumMoney(variants.map(({ revenue }) => revenue)),
    units: unitsOf(variants.map(({ units }) => ({ quantity: units }))),
    orderCount: orders.filter(
      (order) => isSale(order) && isWithin(order.createdAt, range)
    ).length,
    profit: sumMoney(variants.map(({ profit }) => profit ?? 0)),
    revenueWithoutCost: sumMoney(
      variants.map(({ profit, revenue }) => (profit === null ? revenue : 0))
    ),
  };
}
