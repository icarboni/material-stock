import { Link } from "react-router";

export interface BarItem {
  id: string;
  name: string;
  detail?: string;
  /** Null when the value is unknown, which is not the same as zero. */
  value: number | null;
  to?: string;
}

/** Ranked horizontal bars. The numbers are text, so it is its own table. */
export function BarList({
  label,
  items,
  formatValue,
}: {
  label: string;
  items: BarItem[];
  formatValue: (value: number) => string;
}) {
  const max = Math.max(1, ...items.map(({ value }) => value ?? 0));

  return (
    <ol aria-label={label} className="space-y-4 px-4 py-4 sm:px-5">
      {items.map(({ id, name, detail, value, to }) => (
        <li key={id} className="text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <span className="min-w-0">
              {to ? (
                <Link to={to} className="font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
                  {name}
                </Link>
              ) : (
                <span className="font-medium">{name}</span>
              )}
              {detail && <span className="text-muted-foreground"> {detail}</span>}
            </span>
            <span className={value === null ? "text-muted-foreground" : "font-semibold tabular-nums"}>
              {value === null ? "Unknown" : formatValue(value)}
            </span>
          </div>
          <div aria-hidden className="mt-1.5 h-2 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-chart-1"
              style={{ width: `${(Math.max(0, value ?? 0) / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
