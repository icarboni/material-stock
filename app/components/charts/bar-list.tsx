import { Link } from "react-router";
import { ProductIcon } from "~/components/illustrations";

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
  showProductIcons = false,
}: {
  label: string;
  items: BarItem[];
  formatValue: (value: number) => string;
  showProductIcons?: boolean;
}) {
  const max = Math.max(1, ...items.map(({ value }) => value ?? 0));

  return (
    <ol
      aria-label={label}
      className="grid grid-cols-[minmax(0,1fr)_24%_auto] gap-x-4 gap-y-3 px-panel pb-5 pt-3"
    >
      {items.map(({ id, name, detail, value, to }) => (
        <li key={id} className="col-span-full grid min-h-9 grid-cols-subgrid items-center">
          <span className="flex min-w-0 items-center gap-3">
            {showProductIcons && <ProductIcon name={name} />}
            <span className="min-w-0">
              {to ? (
                <Link
                  to={to}
                  className="rounded font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {name}
                </Link>
              ) : (
                <span className="font-medium">{name}</span>
              )}
              {detail && (
                <span className="block text-xs text-muted-foreground">{detail}</span>
              )}
            </span>
          </span>
          <span aria-hidden className="h-2 overflow-hidden rounded-full bg-chart-track">
            <span
              className="block h-full rounded-full bg-chart-bar"
              style={{ width: `${(Math.max(0, value ?? 0) / max) * 100}%` }}
            />
          </span>
          <span className={value === null ? "text-right text-muted-foreground" : "text-right font-semibold"}>
            {value === null ? "Unknown" : formatValue(value)}
          </span>
        </li>
      ))}
    </ol>
  );
}
