import { useState } from "react";
import { cn } from "~/lib/utils";
import { ChartTable } from "./chart-table";
import { PlotFrame, PlotTooltip } from "./plot-frame";
import { niceCeiling } from "./scale";

export interface Column {
  /** Names the column, such as "Week of 3 Mar". */
  label: string;
  value: number;
  /** The value and anything else worth knowing, in words. */
  detail: string;
}

/** Columns over time. Each one is a button, so touch and keyboard work. */
export function ColumnChart({
  label,
  columns,
  formatTick,
  start,
  end,
}: {
  label: string;
  columns: Column[];
  formatTick: (value: number) => string;
  start: string;
  end: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceCeiling(Math.max(...columns.map(({ value }) => value)));

  return (
    <div role="group" aria-label={label} className="flex flex-1 flex-col">
      <PlotFrame max={max} formatTick={formatTick} start={start} end={end}>
        <div className="absolute inset-0 flex" onPointerLeave={() => setActive(null)}>
          {columns.map((column, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${column.label}: ${column.detail}`}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className="flex h-full flex-1 items-end justify-center rounded px-px outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span
                className={cn(
                  "w-full max-w-6 rounded-t bg-chart-bar transition-opacity",
                  active !== null && active !== index && "opacity-45"
                )}
                style={{ height: `${(column.value / max) * 100}%` }}
              />
            </button>
          ))}
        </div>
        {active !== null && (
          <PlotTooltip position={(active + 0.5) / columns.length}>
            <span className="block font-semibold">{columns[active].detail}</span>
            <span className="text-muted-foreground">{columns[active].label}</span>
          </PlotTooltip>
        )}
      </PlotFrame>
      <ChartTable
        label={label}
        columns={["Period", "Value"]}
        rows={columns.map((column) => [column.label, column.detail])}
      />
    </div>
  );
}
