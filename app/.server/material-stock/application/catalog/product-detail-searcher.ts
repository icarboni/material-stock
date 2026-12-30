import { inject, injectable } from "inversify";
import {
  evaluateVariant,
  unitsFromLine,
  type VariantEconomics,
} from "../../domain/production/variant-economics";
import type { ForecastStatus } from "../../domain/purchasing/material-forecast";
import { isWithin, trailingRanges } from "../../domain/sales/date-range";
import {
  changeBetween,
  itemsSold,
  salesByProduct,
  salesByVariant,
  type SalesFigures,
} from "../../domain/sales/product-sales";
import { roundMoney } from "../../domain/shared/money";
import { salesTrend, type TrendPoint } from "../analytics/sales-analyst";
import { forecastShop } from "../purchasing/forecast-searcher";
import { ShopSnapshotLoader } from "../shop/shop-snapshot-loader";

export interface RecipeLine {
  materialId: string;
  name: string;
  quantityPerUnit: number;
  cost: number;
  stock: number;
  unitsPossible: number;
  daysLeft: number | null;
  status: ForecastStatus;
}

export interface VariantDetail extends VariantEconomics {
  /** Sales in the last 30 days. */
  sales: SalesFigures;
  recipe: RecipeLine[];
}

export interface ProductDetail {
  id: string;
  name: string;
  /** The last 30 days, compared with the 30 before. */
  sales: SalesFigures;
  unitsChange: number | null;
  /** Position by units sold among all products, from 1, or null without sales. */
  rank: number | null;
  productCount: number;
  lastSoldAt: Date | null;
  weekly: TrendPoint[];
  variants: VariantDetail[];
}

const RECENT_DAYS = 30;
const WEEKS_SHOWN = 12;

/** Everything about one product, or null if it does not exist. */
@injectable()
export class ProductDetailSearcher {
  constructor(
    @inject(ShopSnapshotLoader)
    private readonly shop: ShopSnapshotLoader
  ) {}

  async search(productId: string, now: Date): Promise<ProductDetail | null> {
    const snapshot = await this.shop.load();
    const { orders, products, bills } = snapshot;
    const product = products.find(({ id }) => id === productId);
    if (!product) return null;

    const sold = itemsSold(orders);
    const { current, previous } = trailingRanges(now, RECENT_DAYS);
    const recent = salesByVariant(
      sold.filter(({ soldAt }) => isWithin(soldAt, current)),
      products,
      bills
    );
    const ranking = salesByProduct(recent)
      .filter(({ productId: id }) => id !== null)
      .sort((a, b) => b.units - a.units);
    const sales = ranking.find(({ id }) => id === productId) ?? {
      units: 0,
      revenue: 0,
      profit: null,
    };

    const variantIds = new Set(product.variants.map(({ id }) => id));
    const own = sold.filter(({ variantId }) => variantId && variantIds.has(variantId));
    const unitsBefore = own
      .filter(({ soldAt }) => isWithin(soldAt, previous))
      .reduce((total, { quantity }) => total + quantity, 0);
    const forecasts = new Map(
      forecastShop(snapshot, now).map((forecast) => [forecast.materialId, forecast])
    );

    return {
      id: product.id,
      name: product.name,
      sales: { units: sales.units, revenue: sales.revenue, profit: sales.profit },
      unitsChange: changeBetween(sales.units, unitsBefore),
      rank:
        sales.units > 0
          ? 1 + ranking.filter(({ units }) => units > sales.units).length
          : null,
      productCount: products.length,
      lastSoldAt: own.reduce<Date | null>(
        (latest, { soldAt }) => (!latest || soldAt > latest ? soldAt : latest),
        null
      ),
      weekly: salesTrend(own, trailingRanges(now, WEEKS_SHOWN * 7).current, WEEKS_SHOWN),
      variants: product.variants.map((variant) => {
        const bom = bills.get(variant.id) ?? [];
        const { units, revenue, profit } = recent.find(({ id }) => id === variant.id) ?? {
          units: 0,
          revenue: 0,
          profit: null,
        };
        return {
          ...evaluateVariant(variant, bom),
          sales: { units, revenue, profit },
          recipe: bom.map((line) => ({
            materialId: line.material.id,
            name: line.material.name,
            quantityPerUnit: line.quantityPerUnit,
            cost: roundMoney(line.material.price * line.quantityPerUnit),
            stock: line.material.stock,
            unitsPossible: unitsFromLine(line),
            daysLeft: forecasts.get(line.material.id)?.daysLeft ?? null,
            status: forecasts.get(line.material.id)?.status ?? "ok",
          })),
        };
      }),
    };
  }
}
