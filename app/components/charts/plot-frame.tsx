import type { ReactNode } from "react";

/** The axis, grid lines and range labels shared by the charts over time. */
export function PlotFrame({
  max,
  formatTick,
  start,
  end,
  children,
}: {
  max: number;
  formatTick: (value: number) => string;
  start: string;
  end: string;
  children: ReactNode;
}) {
  return (
    <div className="grid flex-1 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 pt-2 text-xs text-muted-foreground">
      <div aria-hidden className="flex flex-col justify-between text-right tabular-nums">
        {[max, max / 2, 0].map((tick) => (
          <span key={tick} className="-my-2">
            {formatTick(tick)}
          </span>
        ))}
      </div>
      <div className="relative min-h-44">
        <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2].map((line) => (
            <div key={line} className="border-t border-dashed border-border last:border-solid" />
          ))}
        </div>
        {children}
      </div>
      <div aria-hidden className="col-start-2 flex justify-between">
        <span>{start}</span>
        <span>{end}</span>
      </div>
    </div>
  );
}

/** Follows the active point, but stays inside the plot at both ends. */
export function PlotTooltip({
  position,
  children,
}: {
  /** From 0, the left edge, to 1, the right edge. */
  position: number;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden
      style={{ left: `${position * 100}%`, transform: `translateX(-${position * 100}%)` }}
      className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-md border border-border bg-popover px-3 py-2 text-popover-foreground shadow-dialog"
    >
      {children}
    </div>
  );
}
