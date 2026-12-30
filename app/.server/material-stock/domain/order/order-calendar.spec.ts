import { describe, expect, it } from "vitest";
import { anOrder } from "../../testing/builders";
import { monthOf, parseMonth, recentMonths, salesByPeriod } from "./order-calendar";

const now = new Date("2026-03-15T12:00:00Z");

describe("months", () => {
  it("uses UTC at month boundaries", () => {
    expect(monthOf(new Date("2026-02-28T23:59:59Z"))).toBe("2026-02");
    expect(monthOf(new Date("2026-03-01T00:00:00Z"))).toBe("2026-03");
  });

  it("lists recent months across a year boundary", () => {
    expect(recentMonths(now, 4)).toEqual(["2026-03", "2026-02", "2026-01", "2025-12"]);
  });

  it.each([null, "", "2026-13", "2026-1", '2026-01" OR 1=1'])(
    "falls back to the current month for %j",
    (value) => {
      expect(parseMonth(value, now)).toBe("2026-03");
    }
  );

  it("accepts a real month", () => {
    expect(parseMonth("2025-11", now)).toBe("2025-11");
  });
});

describe("salesByPeriod", () => {
  const order = (createdAt: string, totalPrice: number) =>
    anOrder({ createdAt: new Date(createdAt), totalPrice });

  it("splits sales into rolling periods, oldest first", () => {
    const periods = salesByPeriod(
      [
        order("2026-03-15T12:00:00Z", 10),
        order("2026-03-09T00:00:00Z", 5.55),
        order("2026-03-05T00:00:00Z", 7),
        order("2026-01-01T00:00:00Z", 99),
      ],
      now,
      { periods: 2, days: 7 }
    );

    expect(periods.map(({ revenue, orderCount }) => [revenue, orderCount])).toEqual([
      [7, 1],
      [15.55, 2],
    ]);
  });

  it("leaves out cancelled orders", () => {
    const [period] = salesByPeriod(
      [anOrder({ createdAt: now, cancelledAt: now }), order("2026-03-15T11:00:00Z", 10)],
      now,
      { periods: 1, days: 7 }
    );
    expect(period).toMatchObject({ revenue: 10, orderCount: 1 });
  });

  it("counts an order on a boundary exactly once", () => {
    const [older, newer] = salesByPeriod([], now, { periods: 2, days: 7 });
    expect(older.end).toEqual(newer.start);

    const periods = salesByPeriod([anOrder({ createdAt: newer.start })], now, {
      periods: 2,
      days: 7,
    });
    expect(periods.map(({ orderCount }) => orderCount)).toEqual([0, 1]);
  });
});
