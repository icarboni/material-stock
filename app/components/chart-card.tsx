import type { ComponentProps } from "react";
import { EmptyState } from "~/components/empty-state";
import { SectionCard } from "~/components/section-card";
import { CardContent } from "~/components/ui/card";
import { ChartLegend, type ChartConfig } from "~/components/ui/chart";

/** A chart with its title, legend and what to show without data. */
export function ChartCard({
  legend,
  empty,
  children,
  ...card
}: Omit<ComponentProps<typeof SectionCard>, "actions"> & {
  legend?: ChartConfig;
  /** Set when there is nothing to plot. */
  empty?: { title: string; description?: string } | false;
}) {
  return (
    <SectionCard {...card} actions={legend && !empty && <ChartLegend config={legend} />}>
      {empty ? (
        <EmptyState title={empty.title}>{empty.description}</EmptyState>
      ) : (
        <CardContent className="flex flex-1 flex-col">{children}</CardContent>
      )}
    </SectionCard>
  );
}
