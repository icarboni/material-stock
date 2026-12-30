import { isSale, type Order, type OrderItem } from "../order/order";
import type { ProductWithVariants } from "../product/product";
import type { BomLine } from "../production/bill-of-materials";
import { costVariant } from "../production/variant-economics";
import { roundMoney, sumMoney } from "../shared/money";
import { isWithin, type DateRange } from "./date-range";

export interface SoldItem extends OrderItem {
  soldAt: Date;
}

/** Everything sold and kept by the customer, optionally within a period. */
export function itemsSold(orders: Order[], range?: DateRange): SoldItem[] {
  return orders
    .filter(
      (order) => isSale(order) && (!range || isWithin(order.createdAt, range))
    )
    .flatMap((order) =>
      order.items
        .filter(({ quantity }) => quantity > 0)
        .map((item) => ({ ...item, soldAt: order.createdAt }))
    );
}

export interface SalesFigures {
  units: number;
  /** Units times the price paid after discounts. Shipping is not included. */
  revenue: number;
  /**
   * Revenue minus today's cost of the materials, before labour, fees and
   * shipping. Null when the cost of something sold is unknown.
   */
  profit: number | null;
}

export interface VariantSales extends SalesFigures {
  id: string;
  /** Null when the variant is no longer in the catalogue. */
  productId: string | null;
  productName: string;
  variantName: string;
}

export interface ProductSales extends SalesFigures {
  id: string;
  /** Null when the product is no longer in the catalogue. */
  productId: string | null;
  name: string;
}

export function revenueOf(items: Pick<OrderItem, "quantity" | "unitPrice">[]): number {
  return sumMoney(items.map(({ quantity, unitPrice }) => quantity * unitPrice));
}

export function unitsOf(items: Pick<OrderItem, "quantity">[]): number {
  return items.reduce((total, { quantity }) => total + quantity, 0);
}

/**
 * Sales of every variant in the catalogue, including those that sold nothing,
 * and of variants that were sold but have since been removed from the shop.
 */
export function salesByVariant(
  items: SoldItem[],
  products: ProductWithVariants[],
  bills: Map<string, BomLine[]>
): VariantSales[] {
  const catalogue = products.flatMap((product) =>
    product.variants.map((variant) => ({ product, variant }))
  );
  const known = new Set(catalogue.map(({ variant }) => variant.id));
  const itemsById = groupBy(items, (item) =>
    item.variantId && known.has(item.variantId)
      ? item.variantId
      : `removed:${item.productName}:${item.variantName}`
  );

  const current = catalogue.map(({ product, variant }): VariantSales => {
    const sold = itemsById.get(variant.id) ?? [];
    const revenue = revenueOf(sold);
    const units = unitsOf(sold);
    const costing = costVariant(variant.price, bills.get(variant.id) ?? []);
    return {
      id: variant.id,
      productId: product.id,
      productName: product.name,
      variantName: variant.name,
      units,
      revenue,
      profit: costing && roundMoney(revenue - units * costing.materialCost),
    };
  });
  const removed = [...itemsById]
    .filter(([id]) => !known.has(id))
    .map(([id, sold]): VariantSales => ({
      id,
      productId: null,
      productName: sold[0].productName,
      variantName: sold[0].variantName,
      units: unitsOf(sold),
      revenue: revenueOf(sold),
      profit: null,
    }));

  return [...current, ...removed];
}

export function salesByProduct(variants: VariantSales[]): ProductSales[] {
  const groups = groupBy(
    variants,
    ({ productId, productName }) => productId ?? `removed:${productName}`
  );
  return [...groups].map(([id, group]) => ({
    id,
    productId: group[0].productId,
    name: group[0].productName,
    units: group.reduce((total, { units }) => total + units, 0),
    revenue: sumMoney(group.map(({ revenue }) => revenue)),
    profit: totalProfit(group),
  }));
}

/** Null if anything that sold has an unknown cost: unknown is not zero. */
function totalProfit(sales: VariantSales[]): number | null {
  const sold = sales.filter(({ units }) => units > 0);
  const relevant = sold.length > 0 ? sold : sales;
  const profits = relevant.flatMap(({ profit }) => (profit === null ? [] : [profit]));
  return profits.length === relevant.length ? sumMoney(profits) : null;
}

export interface SalesShare {
  /** Null for the group of all smaller products. */
  id: string | null;
  name: string;
  revenue: number;
  /** Part of the total, from 0 to 1. */
  share: number;
}

/** Each product's part of the revenue, with the smaller ones added together. */
export function shareOfSales(products: ProductSales[], limit: number): SalesShare[] {
  const sold = products
    .filter(({ revenue }) => revenue > 0)
    .sort((a, b) => b.revenue - a.revenue);
  const total = sumMoney(sold.map(({ revenue }) => revenue));
  const toShare = (id: string | null, name: string, revenue: number) => ({
    id,
    name,
    revenue,
    share: revenue / total,
  });

  // A group of one would hide a name without saving any space.
  const shown = sold.length <= limit + 1 ? sold : sold.slice(0, limit);
  const rest = sold.slice(shown.length);
  return [
    ...shown.map(({ id, name, revenue }) => toShare(id, name, revenue)),
    ...(rest.length > 0
      ? [toShare(null, "Other", sumMoney(rest.map(({ revenue }) => revenue)))]
      : []),
  ];
}

export interface SlowMover extends VariantSales {
  /** Last sale ever, or null if it never sold. */
  lastSoldAt: Date | null;
}

/**
 * Variants that sold less than half the average, slowest first. Those added
 * during the period are left out, as they had less time to sell.
 */
export function slowMovers(
  variants: VariantSales[],
  products: ProductWithVariants[],
  allSold: SoldItem[],
  range: DateRange
): SlowMover[] {
  const established = new Set(
    products
      .flatMap((product) => product.variants)
      .filter(({ createdAt }) => createdAt <= range.start)
      .map(({ id }) => id)
  );
  const candidates = variants.filter(({ id }) => established.has(id));
  const average =
    candidates.reduce((total, { units }) => total + units, 0) / candidates.length;
  const lastSold = lastSaleByVariant(allSold);

  return candidates
    .filter(({ units }) => units === 0 || units < average / 2)
    .map((variant) => ({ ...variant, lastSoldAt: lastSold.get(variant.id) ?? null }))
    .sort(
      (a, b) =>
        a.units - b.units ||
        (a.lastSoldAt?.getTime() ?? 0) - (b.lastSoldAt?.getTime() ?? 0)
    );
}

export function lastSaleByVariant(items: SoldItem[]): Map<string, Date> {
  const latest = new Map<string, Date>();
  for (const { variantId, soldAt } of items) {
    if (!variantId) continue;
    const current = latest.get(variantId);
    if (!current || soldAt > current) latest.set(variantId, soldAt);
  }
  return latest;
}

/** Relative change, or null when there is nothing to compare with. */
export function changeBetween(current: number, previous: number): number | null {
  return previous > 0 ? (current - previous) / previous : null;
}

export function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}
