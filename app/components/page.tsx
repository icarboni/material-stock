import type { ReactNode } from "react";

export function Page({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-content space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pb-2">
        <div>
          <h1 className="text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-1.5 max-w-prose text-muted-foreground">
            {description}
          </p>
        </div>
        {actions}
      </header>
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && (
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {children}
        </p>
      )}
    </div>
  );
}

export function Notice({
  tone,
  children,
}: {
  tone: "success" | "danger" | "neutral";
  children: ReactNode;
}) {
  const colors = {
    success: "border-success/30 bg-success-soft",
    danger: "border-danger/30 bg-danger-soft",
    neutral: "border-border bg-muted/60",
  }[tone];
  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm ${colors}`}
    >
      {children}
    </p>
  );
}
