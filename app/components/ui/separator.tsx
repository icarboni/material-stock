import type { ComponentProps } from "react";
import { cn } from "cn";
import { Separator as SeparatorPrimitive } from "radix-ui";

function Separator({
  className,
  decorative = true,
  ...props
}: ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      className={cn("h-px w-full shrink-0 bg-border", className)}
      {...props}
    />
  );
}

export { Separator };
