import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "~/components/ui/chart";
import { ChartTable } from "./chart-table";
import { PLOT_MARGIN, TIME_AXIS, valueAxis } from "./time-axes";

export interface TrendPoint {
  /** A short name for the axis. */
  tick: string;
  label: string;
  current: number;
  /** The same moment in the period before, if there is one. */
  previous?: number;
  previousLabel?: string;
}

const CURRENT: ChartConfig = { current: { label: "This period", color: "var(--chart-1)" } };
const BOTH: ChartConfig = {
  ...CURRENT,
  previous: { label: "Before", color: "var(--chart-previous)", dashed: true },
};

export const trendConfig = (hasPrevious: boolean) => (hasPrevious ? BOTH : CURRENT);

/**
 * A line over time, with the period before it behind it. Arrow keys move
 * through the points.
 */
export function TrendChart({
  label,
  points,
  formatValue,
  formatTick,
}: {
  label: string;
  points: TrendPoint[];
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;
}) {
  const hasPrevious = points[0]?.previous !== undefined;

  return (
    <>
      <ChartContainer config={trendConfig(hasPrevious)}>
        <ComposedChart data={points} margin={PLOT_MARGIN} title={label}>
          <CartesianGrid vertical={false} strokeDasharray="3 4" />
          <XAxis {...TIME_AXIS} />
          <YAxis {...valueAxis(points.flatMap(({ current, previous = 0 }) => [current, previous]), formatTick)} />
          <ChartTooltip
            content={({ active, payload }) => {
              const point: TrendPoint | undefined = active ? payload[0]?.payload : undefined;
              if (!point) return null;
              const rows = [{ series: "current", text: formatValue(point.current) }];
              if (point.previous !== undefined) {
                rows.push({
                  series: "previous",
                  text: `${formatValue(point.previous)}, ${point.previousLabel}`,
                });
              }
              return <ChartTooltipContent label={point.label} rows={rows} />;
            }}
          />
          {hasPrevious && (
            <Line
              dataKey="previous"
              type="monotone"
              stroke="var(--color-previous)"
              strokeWidth={2}
              strokeDasharray="5 6"
              dot={false}
              isAnimationActive={false}
            />
          )}
          <Area
            dataKey="current"
            type="monotone"
            stroke="var(--color-current)"
            strokeWidth={3}
            fill="var(--color-current)"
            fillOpacity={0.1}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ChartContainer>
      <ChartTable
        label={label}
        columns={
          hasPrevious ? ["Period", "Value", "Before", "Value before"] : ["Period", "Value"]
        }
        rows={points.map(({ label: period, current, previous, previousLabel }) => [
          period,
          formatValue(current),
          ...(previous === undefined ? [] : [previousLabel ?? "", formatValue(previous)]),
        ])}
      />
    </>
  );
}
