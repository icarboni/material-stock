import type { ComponentProps } from "react";
import { cn } from "cn";

function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(
        "h-10.5 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive sm:text-sm",
        className
      )}
      {...props}
    />
  );
}

export { Input };
