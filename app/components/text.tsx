import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const textVariants = cva("", {
  variants: {
    variant: {
      muted: "font-normal text-muted-foreground",
      /** A small second line below a name or a number. */
      detail: "block text-xs font-normal text-muted-foreground",
      strong: "font-semibold text-foreground",
    },
  },
  defaultVariants: { variant: "muted" },
});

/** Text that differs from what is around it. */
export function Text({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof textVariants>) {
  return <span className={cn(textVariants({ variant }), className)} {...props} />;
}

/** Explains the assumptions behind the numbers above it. */
export function Note(props: ComponentProps<"p">) {
  return <p className="text-xs text-muted-foreground" {...props} />;
}
