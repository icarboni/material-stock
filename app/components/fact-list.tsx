import type { ReactNode } from "react";
import { cn } from "cn";

/** A few labelled numbers in a row, inside a card. */
export function FactList({
  className,
  children,
}: {
  /** For the number of columns. */
  className?: string;
  children: ReactNode;
}) {
  return <dl className={cn("grid gap-x-4 gap-y-5 px-card py-4", className)}>{children}</dl>;
}

export function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold sm:text-base">{value}</dd>
    </div>
  );
}
