import { useId, useState } from "react";
import { PlotFrame, PlotTooltip } from "./plot-frame";
import { niceCeiling } from "./scale";

export interface TrendSeriesPoint {
  label: string;
  value: number;
}

/**
 * A line over time, with the period before it behind it. One slider moves
 * through the points, so keyboards and screen readers get every value without
 * a tab stop for each.
 */
export function TrendChart({
  label,
  current,
  previous,
  formatValue,
  formatTick,
  start,
  end,
}: {
  label: string;
  current: TrendSeriesPoint[];
  previous: TrendSeriesPoint[] | null;
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;
  start: string;
  end: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const sliderId = useId();
  const last = current.length - 1;
  const max = niceCeiling(
    Math.max(...[...current, ...(previous ?? [])].map(({ value }) => value))
  );
  const pathOf = (points: TrendSeriesPoint[]) =>
    points
      .map(({ value }, index) => `${index ? "L" : "M"}${(index / last) * 100} ${100 - (value / max) * 100}`)
      .join("");
  const describe = (index: number) =>
    `${current[index].label}: ${formatValue(current[index].value)}` +
    (previous ? `, before ${formatValue(previous[index].value)}` : "");

  return (
    <div className="flex h-full flex-col">
      <PlotFrame max={max} formatTick={formatTick} start={start} end={end}>
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <path d={`${pathOf(current)}L100 100L0 100Z`} className="fill-chart-1/10" />
          {previous && (
            <path
              d={pathOf(previous)}
              vectorEffect="non-scaling-stroke"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              className="fill-none stroke-chart-previous"
            />
          )}
          <path
            d={pathOf(current)}
            vectorEffect="non-scaling-stroke"
            strokeWidth={2}
            strokeLinejoin="round"
            className="fill-none stroke-chart-1"
          />
        </svg>
        {active !== null && (
          <>
            <div
              aria-hidden
              className="absolute inset-y-0 border-l border-muted-foreground/50"
              style={{ left: `${(active / last) * 100}%` }}
            />
            <div
              aria-hidden
              className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-chart-1"
              style={{
                left: `${(active / last) * 100}%`,
                top: `${100 - (current[active].value / max) * 100}%`,
              }}
            />
            <PlotTooltip position={active / last}>
              <span className="block text-muted-foreground">{current[active].label}</span>
              <span className="block font-semibold">
                {formatValue(current[active].value)}
              </span>
              {previous && (
                <span className="block text-muted-foreground">
                  {formatValue(previous[active].value)}, {previous[active].label}
                </span>
              )}
            </PlotTooltip>
          </>
        )}
        <label htmlFor={sliderId} className="sr-only">
          {label}
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={last}
          value={active ?? last}
          aria-valuetext={describe(active ?? last)}
          onChange={(event) => setActive(Number(event.currentTarget.value))}
          onFocus={() => {
            setFocused(true);
            setActive((index) => index ?? last);
          }}
          onBlur={() => {
            setFocused(false);
            setActive(null);
          }}
          onPointerMove={(event) => {
            const { left, width } = event.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (event.clientX - left) / width));
            setActive(Math.round(ratio * last));
          }}
          onPointerLeave={() => {
            if (!focused) setActive(null);
          }}
          className="peer absolute inset-0 m-0 size-full cursor-crosshair touch-pan-y opacity-0"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-1 rounded ring-ring/50 peer-focus-visible:ring-[3px]"
        />
      </PlotFrame>
    </div>
  );
}
