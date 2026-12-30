import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "~/components/ui/chart";
import { ChartTable } from "./chart-table";
import { PLOT_MARGIN, TIME_AXIS, valueAxis } from "./time-axes";

export interface Column {
  /** A short name for the axis. */
  tick: string;
  /** Names the column in full, such as "Week of 3 Mar". */
  label: string;
  value: number;
  /** The value and anything else worth knowing, in words. */
  detail: string;
}

const CONFIG: ChartConfig = { value: { label: "Value", color: "var(--chart-bar)" } };

/** Columns over time. Arrow keys move through them. */
export function ColumnChart({
  label,
  columns,
  formatTick,
}: {
  label: string;
  columns: Column[];
  formatTick: (value: number) => string;
}) {
  return (
    <>
      <ChartContainer config={CONFIG}>
        <BarChart data={columns} margin={PLOT_MARGIN} title={label}>
          <CartesianGrid vertical={false} strokeDasharray="3 4" />
          <XAxis {...TIME_AXIS} />
          <YAxis {...valueAxis(columns.map(({ value }) => value), formatTick)} />
          <ChartTooltip
            content={({ active, payload }) => {
              const column: Column | undefined = active ? payload[0]?.payload : undefined;
              return column ? (
                <ChartTooltipContent
                  label={column.label}
                  rows={[{ series: "value", text: column.detail }]}
                />
              ) : null;
            }}
          />
          <Bar
            dataKey="value"
            fill="var(--color-value)"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
            isAnimationActive={false}
          />
        </BarChart>
      </ChartContainer>
      <ChartTable
        label={label}
        columns={["Period", "Value"]}
        rows={columns.map((column) => [column.label, column.detail])}
      />
    </>
  );
}
