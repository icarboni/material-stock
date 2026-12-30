import {
  createContext,
  useContext,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "cn";
import * as RechartsPrimitive from "recharts";

/** Names and colours each series. Use theme tokens, so both themes work. */
export type ChartConfig = Record<
  string,
  { label: string; color: string; dashed?: boolean }
>;

const ChartContext = createContext<ChartConfig>({});

/** Sizes a Recharts chart to its parent and offers each colour as --color-<series>. */
function ChartContainer({
  config,
  className,
  children,
}: {
  config: ChartConfig;
  className?: string;
  children: ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"];
}) {
  const colors = Object.fromEntries(
    Object.entries(config).map(([key, { color }]) => [`--color-${key}`, color])
  ) as CSSProperties;

  return (
    <ChartContext.Provider value={config}>
      <div
        data-slot="chart"
        style={colors}
        className={cn(
          "relative min-h-52 w-full flex-1 text-xs [&_.recharts-cartesian-axis-tick-value]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-sector]:outline-none [&_.recharts-surface]:rounded-md [&_.recharts-surface]:outline-none [&_.recharts-surface:focus-visible]:ring-[3px] [&_.recharts-surface:focus-visible]:ring-ring/50 [&_.recharts-tooltip-cursor]:stroke-border",
          className
        )}
      >
        <div className="absolute inset-0">
          <RechartsPrimitive.ResponsiveContainer
            initialDimension={{ width: 480, height: 208 }}
          >
            {children}
          </RechartsPrimitive.ResponsiveContainer>
        </div>
      </div>
    </ChartContext.Provider>
  );
}

const ChartTooltip = RechartsPrimitive.Tooltip;

/** What the tooltip says about one point. */
function ChartTooltipContent({
  label,
  rows,
}: {
  label: string;
  rows: { series: string; text: string }[];
}) {
  const config = useContext(ChartContext);
  return (
    <div
      role="status"
      className="grid gap-1 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg"
    >
      <span className="text-muted-foreground">{label}</span>
      {rows.map(({ series, text }) => (
        <span key={series} className="flex items-center gap-2 font-semibold">
          {rows.length > 1 && <ChartKey series={series} dashed={config[series]?.dashed} />}
          {text}
        </span>
      ))}
    </div>
  );
}

/** A short line in the style of a series. */
function ChartKey({ series, dashed }: { series: string; dashed?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn("w-4 shrink-0 border-t-2", dashed && "border-dashed")}
      style={{ borderColor: `var(--color-${series})` }}
    />
  );
}

/** Names the series above a chart. */
function ChartLegend({ config }: { config: ChartConfig }) {
  return (
    <ul data-slot="chart-legend" className="flex gap-4 text-xs text-muted-foreground">
      {Object.entries(config).map(([series, { label, color, dashed }]) => (
        <li
          key={series}
          className="flex items-center gap-1.5"
          style={{ [`--color-${series}`]: color } as CSSProperties}
        >
          <ChartKey series={series} dashed={dashed} />
          {label}
        </li>
      ))}
    </ul>
  );
}

export { ChartContainer, ChartLegend, ChartTooltip, ChartTooltipContent };
