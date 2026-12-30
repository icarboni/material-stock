import type { SalesShare } from "~/.server/material-stock/domain/sales/product-sales";
import { formatMoney, formatPercent } from "~/lib/format";

const COLORS = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];
const colorOf = (share: SalesShare, index: number) =>
  share.id === null ? "bg-chart-other" : (COLORS[index] ?? "bg-chart-other");

/** One bar cut into each product's part, with every part named below it. */
export function ShareBar({ shares }: { shares: SalesShare[] }) {
  return (
    <div className="px-4 py-5 sm:px-5">
      <div aria-hidden className="flex h-6 gap-0.5 overflow-hidden rounded-md">
        {shares.map((share, index) => (
          <div
            key={share.id ?? "other"}
            title={`${share.name}: ${formatPercent(share.share)}`}
            className={colorOf(share, index)}
            style={{ width: `${share.share * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-5 space-y-3 text-sm">
        {shares.map((share, index) => (
          <li key={share.id ?? "other"} className="flex items-center gap-3">
            <span aria-hidden className={`size-3 shrink-0 rounded-sm ${colorOf(share, index)}`} />
            <span className="min-w-0 flex-1 truncate">{share.name}</span>
            <span className="tabular-nums text-muted-foreground">
              {formatMoney(share.revenue)}
            </span>
            <span className="w-10 text-right font-semibold tabular-nums">
              {formatPercent(share.share)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
