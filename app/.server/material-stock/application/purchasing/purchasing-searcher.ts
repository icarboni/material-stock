import { inject, injectable } from "inversify";
import type { MaterialForecast } from "../../domain/purchasing/material-forecast";
import {
  costOf,
  priceChange,
  priceHistory,
  spendByMonth,
  spendBySupplier,
  type MonthlySpend,
  type PricePoint,
  type SupplierSpend,
} from "../../domain/purchasing/spending";
import { isWithin, trailingRanges } from "../../domain/sales/date-range";
import { groupBy } from "../../domain/sales/product-sales";
import { roundMoney, sumMoney } from "../../domain/shared/money";
import {
  latestSupplierByMaterial,
  type SupplierOrder,
} from "../../domain/supplier-order/supplier-order";
import { SupplierOrderRepository } from "../../domain/supplier-order/supplier-order-repository";
import { ShopSnapshotLoader } from "../shop/shop-snapshot-loader";
import { forecastShop } from "./forecast-searcher";

export interface ReorderGroup {
  /** Null for materials that were never bought from anyone. */
  supplier: string | null;
  lines: MaterialForecast[];
  total: number;
}

export interface Purchase extends SupplierOrder {
  materialName: string;
  total: number;
}

export interface MaterialPrices {
  materialId: string;
  name: string;
  history: PricePoint[];
  change: number | null;
}

export interface PurchasingOverview {
  reorder: ReorderGroup[];
  reorderTotal: number;
  /** The last twelve months. */
  spend: {
    total: number;
    byMonth: MonthlySpend[];
    bySupplier: SupplierSpend[];
  };
  /** Largest increase first. */
  prices: MaterialPrices[];
  /** Newest first. */
  purchases: Purchase[];
}

const MONTHS_SHOWN = 12;

/** What to buy, from whom, and what buying has cost so far. */
@injectable()
export class PurchasingSearcher {
  constructor(
    @inject(ShopSnapshotLoader)
    private readonly shop: ShopSnapshotLoader,
    @inject(SupplierOrderRepository)
    private readonly supplierOrders: SupplierOrderRepository
  ) {}

  async search(now: Date): Promise<PurchasingOverview> {
    const [snapshot, supplierOrders] = await Promise.all([
      this.shop.load(),
      this.supplierOrders.getSupplierOrders(),
    ]);
    const reorder = groupBySupplier(
      forecastShop(snapshot, now).filter(({ suggestedPurchase }) => suggestedPurchase > 0),
      latestSupplierByMaterial(supplierOrders)
    );
    const names = new Map(snapshot.materials.map(({ id, name }) => [id, name]));
    const { current } = trailingRanges(now, 365);
    const lastYear = supplierOrders.filter(({ createdAt }) =>
      isWithin(createdAt, current)
    );

    return {
      reorder,
      reorderTotal: sumMoney(reorder.map(({ total }) => total)),
      spend: {
        total: sumMoney(lastYear.map(costOf)),
        byMonth: spendByMonth(supplierOrders, now, MONTHS_SHOWN),
        bySupplier: spendBySupplier(lastYear),
      },
      prices: snapshot.materials
        .map(({ id, name }) => {
          const history = priceHistory(supplierOrders, id);
          return { materialId: id, name, history, change: priceChange(history) };
        })
        .filter(({ history }) => history.length > 0)
        .sort((a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity)),
      purchases: [...supplierOrders]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((order) => ({
          ...order,
          materialName: names.get(order.rawMaterialId) ?? "Removed material",
          total: roundMoney(costOf(order)),
        })),
    };
  }
}

/** Keeps the order of `lines`, so the most urgent supplier comes first. */
function groupBySupplier(
  lines: MaterialForecast[],
  suppliers: Map<string, string>
): ReorderGroup[] {
  return [
    ...groupBy(lines, ({ materialId }) => suppliers.get(materialId) ?? ""),
  ].map(([supplier, group]) => ({
    supplier: supplier || null,
    lines: group,
    total: sumMoney(group.map(({ purchaseCost }) => purchaseCost)),
  }));
}
