import { isSale, type Order } from "./order";
import { sumMoney } from "../shared/money";

export const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Months are compared in UTC so results do not depend on the server's zone. */
export function monthOf(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/** Returns the month if it is a real `YYYY-MM` value, otherwise the current one. */
export function parseMonth(value: string | null, now: Date): string {
  return value && MONTH_PATTERN.test(value) ? value : monthOf(now);
}

/** The `count` most recent months, newest first. */
export function recentMonths(now: Date, count: number): string[] {
  return Array.from({ length: count }, (_, index) =>
    monthOf(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1)))
  );
}

export interface PeriodSales {
  /** Start of the period, inclusive. */
  start: Date;
  /** End of the period, exclusive. */
  end: Date;
  revenue: number;
  orderCount: number;
}

/**
 * Splits the time before `now` into equal, back-to-back periods, oldest first.
 * Rolling periods are used so that every one is complete and comparable.
 * Cancelled orders are left out.
 */
export function salesByPeriod(
  orders: Order[],
  now: Date,
  options: { periods: number; days: number }
): PeriodSales[] {
  const length = options.days * DAY_MS;
  // Half-open periods would drop an order placed exactly at `now`.
  const finalEnd = now.getTime() + 1;

  const sales = orders.filter(isSale);

  return Array.from({ length: options.periods }, (_, index) => {
    const end = finalEnd - (options.periods - 1 - index) * length;
    const start = end - length;
    const inPeriod = sales.filter((order) => {
      const time = order.createdAt.getTime();
      return time >= start && time < end;
    });
    return {
      start: new Date(start),
      end: new Date(end),
      revenue: sumMoney(inPeriod.map((order) => order.totalPrice)),
      orderCount: inPeriod.length,
    };
  });
}
