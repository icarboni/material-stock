import { DAY_MS } from "../order/order-calendar";
import type { BomLine } from "../production/bill-of-materials";
import { suggestPurchase } from "../production/production-plan";
import { needsReorder, type RawMaterial } from "../raw-material/raw-material";
import { isWithin, trailingRanges } from "../sales/date-range";
import type { SoldItem } from "../sales/product-sales";
import { roundMoney } from "../shared/money";

/** Recent sales used to estimate how fast materials are used. */
export const USAGE_WINDOW_DAYS = 60;
/** A shop with less history than this still gets a cautious estimate. */
const SHORTEST_WINDOW_DAYS = 14;
/** Reordering is due this long before the last possible day. */
const REORDER_SOON_DAYS = 7;
/** A purchase should last this long after it arrives. */
const COVER_DAYS = 30;

/**
 * - `order-now`: used up before a new delivery could arrive, or already gone.
 * - `order-soon`: should be ordered within a week, or is at its reorder point.
 * - `ok`: nothing to do yet.
 */
export type ForecastStatus = "order-now" | "order-soon" | "ok";

export interface MaterialForecast {
  materialId: string;
  name: string;
  stock: number;
  /** Average units used per day, if every sale is made to order. */
  dailyUse: number;
  /** Null when recent sales did not use the material. */
  daysLeft: number | null;
  runsOutOn: Date | null;
  leadTimeDays: number | null;
  /** Last day to order without running out. Null without a lead time. */
  reorderBy: Date | null;
  status: ForecastStatus;
  suggestedPurchase: number;
  purchaseCost: number;
}

/** Units of each material used per day by recent sales. */
export function dailyMaterialUse(
  sold: SoldItem[],
  bills: Map<string, BomLine[]>,
  now: Date
): Map<string, number> {
  const days = usageWindow(sold, now);
  const { current } = trailingRanges(now, days);
  const use = new Map<string, number>();

  for (const { variantId, quantity, soldAt } of sold) {
    if (!variantId || !isWithin(soldAt, current)) continue;
    for (const { material, quantityPerUnit } of bills.get(variantId) ?? []) {
      const total = use.get(material.id) ?? 0;
      use.set(material.id, total + (quantity * quantityPerUnit) / days);
    }
  }
  return use;
}

/** Dividing by days before the first sale would make use look too low. */
function usageWindow(sold: SoldItem[], now: Date): number {
  const firstSale = Math.min(...sold.map(({ soldAt }) => soldAt.getTime()));
  // One more millisecond than has passed, so the first sale is inside it.
  const daysOfHistory = Math.ceil((now.getTime() + 1 - firstSale) / DAY_MS);
  return Math.min(USAGE_WINDOW_DAYS, Math.max(SHORTEST_WINDOW_DAYS, daysOfHistory));
}

export function forecastMaterial(
  material: RawMaterial,
  dailyUse: number,
  now: Date
): MaterialForecast {
  const { stock, leadTimeDays } = material;
  const daysLeft = dailyUse > 0 ? Math.max(0, stock) / dailyUse : null;
  const daysToReorder =
    daysLeft === null || leadTimeDays === null ? null : daysLeft - leadTimeDays;
  const inDays = (days: number | null) =>
    days === null ? null : new Date(now.getTime() + Math.floor(days) * DAY_MS);

  const suggestedPurchase = purchaseFor(material, dailyUse, daysToReorder);
  return {
    materialId: material.id,
    name: material.name,
    stock,
    dailyUse,
    daysLeft,
    runsOutOn: inDays(daysLeft),
    leadTimeDays,
    reorderBy: inDays(daysToReorder && Math.max(0, daysToReorder)),
    status: statusOf(material, daysLeft, daysToReorder),
    suggestedPurchase,
    purchaseCost: roundMoney(suggestedPurchase * material.price),
  };
}

function statusOf(
  material: RawMaterial,
  daysLeft: number | null,
  daysToReorder: number | null
): ForecastStatus {
  if (material.stock <= 0 || (daysLeft !== null && daysLeft < 1)) return "order-now";
  if (daysToReorder !== null && daysToReorder < 1) return "order-now";
  if (daysToReorder !== null && daysToReorder < REORDER_SOON_DAYS) return "order-soon";
  return needsReorder(material) ? "order-soon" : "ok";
}

/**
 * Enough to last until the delivery arrives and a month beyond, or to refill
 * to twice the reorder point, whichever is more.
 */
function purchaseFor(
  material: RawMaterial,
  dailyUse: number,
  daysToReorder: number | null
): number {
  const isDue =
    needsReorder(material) ||
    (daysToReorder !== null && daysToReorder < REORDER_SOON_DAYS);
  if (!isDue) return 0;
  const neededForSales =
    dailyUse * ((material.leadTimeDays ?? 0) + COVER_DAYS) - material.stock;
  return Math.max(suggestPurchase(material, 0), Math.ceil(neededForSales));
}

const STATUS_ORDER: Record<ForecastStatus, number> = {
  "order-now": 0,
  "order-soon": 1,
  ok: 2,
};

/** Most urgent first. */
export function byUrgency(a: MaterialForecast, b: MaterialForecast): number {
  return (
    STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
    (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity) ||
    a.name.localeCompare(b.name)
  );
}
