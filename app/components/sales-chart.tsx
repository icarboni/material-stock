import { useState } from "react";
import type { PeriodSales } from "~/.server/material-stock/domain/order/order-calendar";
import {
  formatMoney,
  formatShortDate,
  formatWholeMoney,
  pluralize,
} from "~/lib/format";
import { cn } from "~/lib/utils";

/** Rounds up to a value that is clean on an axis, as is its half. */
export function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 3, 4, 6, 8, 10].find((factor) => factor * power >= value) ?? 10;
  return step * power;
}

/** Weekly revenue columns. Each one is a button, so touch and keyboard work. */
export function SalesChart({ weeks }: { weeks: PeriodSales[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceCeiling(Math.max(...weeks.map(({ revenue }) => revenue)));
  const shown = weeks[active ?? weeks.length - 1];

  return (
    <figure className="flex h-full flex-col px-4 py-4 sm:px-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
        <span className="font-semibold">Weekly revenue</span>
        <span className="text-muted-foreground">
          <span className="font-semibold text-foreground">
            {formatMoney(shown.revenue)}
          </span>{" "}
          from {pluralize(shown.orderCount, "order")}, week of{" "}
          {formatShortDate(shown.start)}
        </span>
      </figcaption>

      <div className="mt-5 flex min-h-44 flex-1 gap-3">
        <div
          aria-hidden
          className="flex flex-col justify-between text-right text-xs tabular-nums text-muted-foreground"
        >
          {[max, max / 2, 0].map((tick) => (
            <span key={tick} className="-my-2">
              {formatWholeMoney(tick)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2].map((line) => (
              <div key={line} className="border-t border-border" />
            ))}
          </div>
          <div
            className="absolute inset-0 flex"
            onPointerLeave={() => setActive(null)}
          >
            {weeks.map((week, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Week of ${formatShortDate(week.start)}: ${formatMoney(week.revenue)} from ${pluralize(week.orderCount, "order")}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className="group flex h-full flex-1 items-end justify-center rounded px-px outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span
                  className={cn(
                    "w-full max-w-6 rounded-t bg-chart-1 transition-opacity",
                    active !== null && active !== index && "opacity-45"
                  )}
                  style={{ height: `${(week.revenue / max) * 100}%` }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className="mt-3 flex justify-between pl-12 text-xs text-muted-foreground"
      >
        <span>{formatShortDate(weeks[0].start)}</span>
        <span>Today</span>
      </div>
    </figure>
  );
}
