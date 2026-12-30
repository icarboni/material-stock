import type { ComponentProps } from "react";
import { cn } from "cn";

function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn("font-sans text-xs text-muted-foreground select-none", className)}
      {...props}
    />
  );
}

export { Kbd };
