import type { ComponentProps, ReactNode } from "react";
import { Empty, EmptyDescription, EmptyTitle } from "~/components/ui/empty";

/** Says why there is nothing here and what to do about it. */
export function EmptyState({
  title,
  variant,
  children,
}: {
  title: string;
  variant?: ComponentProps<typeof Empty>["variant"];
  children?: ReactNode;
}) {
  return (
    <Empty variant={variant}>
      <EmptyTitle>{title}</EmptyTitle>
      {children && <EmptyDescription>{children}</EmptyDescription>}
    </Empty>
  );
}
