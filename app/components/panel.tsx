import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { formatPercent } from "~/lib/format";
import { cn } from "~/lib/utils";

/** A titled block of content. */
export function Panel({
  title,
  description,
  link,
  actions,
  id,
  className,
  children,
}: {
  title: string;
  description?: string;
  link?: { to: string; label: string };
  actions?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-label={title} className={cn("panel scroll-mt-24 overflow-hidden lg:scroll-mt-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-panel pb-2 pt-5">
        <div>
          <h2 className="text-lg font-semibold leading-snug tracking-tight">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {actions}
        {link && (
          <Link to={link.to} className="text-link">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function Figures({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{children}</dl>;
}

export function Figure({
  icon: Icon,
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
    <div className="panel p-3.5 sm:p-5">
      <dt className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <Icon aria-hidden size={19} strokeWidth={1.8} className="hidden shrink-0 text-link sm:block" />
        {label}
      </dt>
      <dd className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
          {value}
        </span>
        {change != null && <Change value={change} />}
      </dd>
      <dd className="mt-1.5 text-xs text-muted-foreground">{detail}</dd>
    </div>
  );
}

function Change({ value }: { value: number }) {
  if (Math.abs(value) < 0.005) return <span className="badge badge-low">Same</span>;
  const isUp = value > 0;
  const Icon = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`badge ${isUp ? "badge-success" : "badge-low"}`}>
      <Icon aria-hidden size={14} />
      <span className="sr-only">{isUp ? "Up" : "Down"}</span>
      {formatPercent(Math.abs(value))}
    </span>
  );
}
