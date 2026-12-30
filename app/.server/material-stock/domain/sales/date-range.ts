import { DAY_MS } from "../order/order-calendar";

/** A period from `start`, inclusive, to `end`, exclusive. */
export interface DateRange {
  start: Date;
  end: Date;
}

export function isWithin(date: Date, { start, end }: DateRange): boolean {
  return date >= start && date < end;
}

/** The last `days` days, and the same length of time just before them. */
export function trailingRanges(
  now: Date,
  days: number
): { current: DateRange; previous: DateRange } {
  // Half-open periods would drop an order placed exactly at `now`.
  const end = new Date(now.getTime() + 1);
  const start = new Date(end.getTime() - days * DAY_MS);
  return {
    current: { start, end },
    previous: { start: new Date(start.getTime() - days * DAY_MS), end: start },
  };
}

/** Cuts a period into back-to-back parts of equal length, oldest first. */
export function splitRange({ start, end }: DateRange, parts: number): DateRange[] {
  const length = (end.getTime() - start.getTime()) / parts;
  const edge = (index: number) =>
    new Date(Math.round(start.getTime() + index * length));
  return Array.from({ length: parts }, (_, index) => ({
    start: edge(index),
    end: edge(index + 1),
  }));
}
