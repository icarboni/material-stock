import type { ComponentProps } from "react";
import { XAxis, YAxis } from "recharts";

/** The axes that charts over time share. Points need a short `tick`. */
export const TIME_AXIS: ComponentProps<typeof XAxis> = {
  dataKey: "tick",
  tickLine: false,
  axisLine: false,
  tickMargin: 10,
  minTickGap: 32,
  interval: "preserveStartEnd",
};

/**
 * The width comes from the longest label. Recharts can measure it too, but
 * sometimes does so before the text is drawn, and then cuts the labels off.
 */
export function valueAxis(
  values: number[],
  formatTick: (value: number) => string
): ComponentProps<typeof YAxis> {
  const longest = formatTick(Math.max(10, ...values)).length;
  return {
    width: longest * 8 + 16,
    tickFormatter: formatTick,
    tickCount: 4,
    tickLine: false,
    axisLine: false,
    tickMargin: 6,
    allowDecimals: false,
  };
}

export const PLOT_MARGIN = { top: 8, right: 12, bottom: 0, left: 0 };
