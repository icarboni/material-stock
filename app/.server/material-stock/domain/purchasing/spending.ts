import { monthOf, recentMonths } from "../order/order-calendar";
import { changeBetween, groupBy } from "../sales/product-sales";
import { sumMoney } from "../shared/money";
import type { SupplierOrder } from "../supplier-order/supplier-order";

export const costOf = ({ quantity, price }: Pick<SupplierOrder, "quantity" | "price">) =>
  quantity * price;

export interface MonthlySpend {
  /** A `YYYY-MM` month. */
  month: string;
  total: number;
}

/** Spend in each of the last `count` months, oldest first. */
export function spendByMonth(
  orders: SupplierOrder[],
  now: Date,
  count: number
): MonthlySpend[] {
  const months = groupBy(orders, (order) => monthOf(order.createdAt));
  return recentMonths(now, count)
    .reverse()
    .map((month) => ({ month, total: sumMoney((months.get(month) ?? []).map(costOf)) }));
}

export interface SupplierSpend {
  supplier: string;
  total: number;
  orderCount: number;
  lastOrderedAt: Date;
}

/** Highest spend first. */
export function spendBySupplier(orders: SupplierOrder[]): SupplierSpend[] {
  return [...groupBy(orders, ({ supplierName }) => supplierName)]
    .map(([supplier, group]) => ({
      supplier,
      total: sumMoney(group.map(costOf)),
      orderCount: group.length,
      lastOrderedAt: new Date(
        Math.max(...group.map(({ createdAt }) => createdAt.getTime()))
      ),
    }))
    .sort((a, b) => b.total - a.total);
}

export interface PricePoint {
  date: Date;
  price: number;
}

/** Unit prices paid for one material, oldest first. */
export function priceHistory(
  orders: SupplierOrder[],
  materialId: string
): PricePoint[] {
  return orders
    .filter(({ rawMaterialId }) => rawMaterialId === materialId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map(({ createdAt, price }) => ({ date: createdAt, price }));
}

/** From the first price paid to the latest, or null with fewer than two. */
export function priceChange(history: PricePoint[]): number | null {
  if (history.length < 2) return null;
  return changeBetween(history[history.length - 1].price, history[0].price);
}
