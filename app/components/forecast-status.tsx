import { AlertTriangle, CheckCircle2, Clock, type LucideIcon } from "lucide-react";
import type { ForecastStatus } from "~/.server/material-stock/domain/purchasing/material-forecast";

const STATUS: Record<
  ForecastStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  "order-now": { label: "Order now", icon: AlertTriangle, className: "badge-danger" },
  "order-soon": { label: "Order soon", icon: Clock, className: "badge-warning" },
  ok: { label: "Enough", icon: CheckCircle2, className: "badge-success" },
};

export function ForecastBadge({ status }: { status: ForecastStatus }) {
  const { label, icon: Icon, className } = STATUS[status];
  return (
    <span className={`badge ${className}`}>
      <Icon aria-hidden size={12} />
      {label}
    </span>
  );
}
