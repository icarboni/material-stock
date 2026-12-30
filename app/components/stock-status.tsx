import { AlertTriangle, CheckCircle2, Clock, type LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import type { RequirementStatus } from "~/.server/material-stock/domain/production/production-plan";
import type { ForecastStatus } from "~/.server/material-stock/domain/purchasing/material-forecast";
import { Badge } from "~/components/ui/badge";
import { formatNumber } from "~/lib/format";

type BadgeVariant = ComponentProps<typeof Badge>["variant"];

const FORECAST: Record<
  ForecastStatus,
  { label: string; icon: LucideIcon; variant: BadgeVariant }
> = {
  "order-now": { label: "Order now", icon: AlertTriangle, variant: "short" },
  "order-soon": { label: "Order soon", icon: Clock, variant: "low" },
  ok: { label: "Enough", icon: CheckCircle2, variant: "ok" },
};

/** Whether a material lasts, going by recent sales. */
export function ForecastBadge({ status }: { status: ForecastStatus }) {
  const { label, icon: Icon, variant } = FORECAST[status];
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}

/** Whether a material covers a production plan. */
export function RequirementBadge({
  status,
  shortage,
}: {
  status: RequirementStatus;
  shortage: number;
}) {
  if (status === "short") return <Badge variant="short">{formatNumber(shortage)} short</Badge>;
  if (status === "reorder") return <Badge variant="low">Reorder after</Badge>;
  return <Badge variant="ok">Enough</Badge>;
}
