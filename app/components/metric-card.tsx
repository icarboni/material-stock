import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Icon } from "~/components/icon";
import { Badge } from "~/components/ui/badge";
import { Card } from "~/components/ui/card";
import { formatPercent } from "~/lib/format";

export function MetricGrid({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{children}</dl>;
}

export function MetricCard({
  icon,
  label,
  value,
  change,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  /** Relative to the period before. Null when there is nothing to compare. */
  change?: number | null;
  detail: string;
}) {
  return (
    <Card variant="metric">
      <dt className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <Icon icon={icon} className="max-sm:hidden" />
        {label}
      </dt>
      <dd className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
          {value}
        </span>
        {change != null && <ChangeBadge value={change} />}
      </dd>
      <dd className="mt-1.5 text-xs text-muted-foreground">{detail}</dd>
    </Card>
  );
}

function ChangeBadge({ value }: { value: number }) {
  if (Math.abs(value) < 0.005) return <Badge variant="low">Same</Badge>;
  const isUp = value > 0;
  const Arrow = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <Badge variant={isUp ? "ok" : "low"}>
      <Arrow aria-hidden />
      <span className="sr-only">{isUp ? "Up" : "Down"}</span>
      {formatPercent(Math.abs(value))}
    </Badge>
  );
}
