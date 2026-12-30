import type { ComponentProps } from "react";
import { cn } from "cn";
import { Progress as ProgressPrimitive } from "radix-ui";

/** A horizontal bar from 0 to 100. */
function Progress({
  className,
  value,
  ...props
}: ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-chart-track", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-chart-bar"
        style={{ width: `${value ?? 0}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
