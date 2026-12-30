import { Pie, PieChart } from "recharts";
import type { SalesShare } from "~/.server/material-stock/domain/sales/product-sales";
import { Text } from "~/components/text";
import { TruncatedText } from "~/components/truncated-text";
import { CardContent } from "~/components/ui/card";
import { ChartContainer, type ChartConfig } from "~/components/ui/chart";
import { formatMoney, formatPercent, formatWholeMoney } from "~/lib/format";

const CONFIG: ChartConfig = { share: { label: "Share of sales", color: "var(--chart-1)" } };

/** The last share gathers the small ones, and has no product. */
const colorOf = ({ id }: SalesShare, index: number) =>
  id === null ? "var(--chart-other)" : `var(--chart-${index + 1})`;

/** A ring cut into each product's part, with every part named beside it. */
export function ShareRing({ shares, total }: { shares: SalesShare[]; total: number }) {
  return (
    <CardContent className="flex flex-wrap items-center justify-center gap-x-8 gap-y-6">
      <div className="relative grid size-44 shrink-0 place-content-center text-center">
        <div aria-hidden className="absolute inset-0 flex">
          <ChartContainer config={CONFIG} className="min-h-0">
            <PieChart accessibilityLayer={false}>
              <Pie
                data={shares.map((share, index) => ({ ...share, fill: colorOf(share, index) }))}
                dataKey="share"
                startAngle={90}
                endAngle={-270}
                innerRadius="69%"
                outerRadius="100%"
                paddingAngle={shares.length > 1 ? 1.5 : 0}
                stroke="none"
                isAnimationActive={false}
              />
            </PieChart>
          </ChartContainer>
        </div>
        <span className="text-xl font-semibold tracking-tight">{formatWholeMoney(total)}</span>
        <Text variant="detail">Total sales</Text>
      </div>
      <ul className="min-w-56 flex-1 space-y-3.5">
        {shares.map((share, index) => (
          <li key={share.id ?? "other"} className="flex items-center gap-3">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: colorOf(share, index) }}
            />
            <span className="min-w-0 flex-1">
              <TruncatedText>{share.name}</TruncatedText>
            </span>
            <Text variant="detail">{formatMoney(share.revenue)}</Text>
            <Text variant="strong" className="w-9 text-right">
              {formatPercent(share.share)}
            </Text>
          </li>
        ))}
      </ul>
    </CardContent>
  );
}
