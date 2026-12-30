import type { ReactNode } from "react";
import { Link } from "react-router";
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
    <section id={id} aria-label={title} className={cn("panel scroll-mt-20 overflow-hidden", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border px-4 py-3.5 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {actions}
        {link && (
          <Link to={link.to} className="text-link text-sm">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function Figures({ children }: { children: ReactNode }) {
  return (
    <dl className="panel grid grid-cols-2 gap-px overflow-hidden bg-border lg:grid-cols-4">
      {children}
    </dl>
  );
}

export function Figure({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="bg-card p-4 sm:p-5">
      <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
      <dd className="mt-1.5 text-2xl font-semibold tracking-tight">{value}</dd>
      <dd className="mt-1 text-xs text-muted-foreground">{detail}</dd>
    </div>
  );
}
