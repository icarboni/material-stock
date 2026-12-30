import type { SalesShare } from "~/.server/material-stock/domain/sales/product-sales";
import { formatMoney, formatPercent, formatWholeMoney } from "~/lib/format";

const STYLES = [
  { stroke: "stroke-chart-1", fill: "bg-chart-1" },
  { stroke: "stroke-chart-2", fill: "bg-chart-2" },
  { stroke: "stroke-chart-3", fill: "bg-chart-3" },
  { stroke: "stroke-chart-4", fill: "bg-chart-4" },
  { stroke: "stroke-chart-5", fill: "bg-chart-5" },
];
const OTHER = { stroke: "stroke-chart-other", fill: "bg-chart-other" };
const styleOf = ({ id }: SalesShare, index: number) =>
  (id === null ? undefined : STYLES[index]) ?? OTHER;

/** In percent of the ring. */
const GAP = 0.7;

/** A ring cut into each product's part, with every part named beside it. */
export function ShareRing({ shares, total }: { shares: SalesShare[]; total: number }) {
  const startOf = (index: number) =>
    shares.slice(0, index).reduce((sum, { share }) => sum + share * 100, 0);
  const gap = shares.length > 1 ? GAP : 0;

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-6 px-panel pb-6 pt-4">
      <div className="relative grid size-44 shrink-0 place-content-center text-center">
        <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 -rotate-90 fill-none">
          {shares.map((share, index) => {
            const length = Math.max(0.3, share.share * 100 - gap);
            return (
              <circle
                key={share.id ?? "other"}
                cx="50"
                cy="50"
                r="42"
                pathLength="100"
                strokeWidth="15"
                strokeDasharray={`${length} ${100 - length}`}
                strokeDashoffset={-startOf(index)}
                className={styleOf(share, index).stroke}
              >
                <title>{`${share.name}: ${formatPercent(share.share)}`}</title>
              </circle>
            );
          })}
        </svg>
        <span className="text-xl font-semibold tracking-tight">{formatWholeMoney(total)}</span>
        <span className="text-xs text-muted-foreground">Total sales</span>
      </div>
      <ul className="min-w-56 flex-1 space-y-3.5">
        {shares.map((share, index) => (
          <li key={share.id ?? "other"} className="flex items-center gap-3">
            <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${styleOf(share, index).fill}`} />
            <span className="min-w-0 flex-1">{share.name}</span>
            <span className="text-xs text-muted-foreground">{formatMoney(share.revenue)}</span>
            <span className="w-9 text-right font-semibold">{formatPercent(share.share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
