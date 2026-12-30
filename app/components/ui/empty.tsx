import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const emptyVariants = cva("flex flex-col items-center gap-1 px-6 py-12 text-center", {
  variants: {
    variant: {
      /** Inside a card. */
      default: "",
      /** On its own on the page. */
      card: "rounded-xl border bg-card shadow-xs",
    },
  },
  defaultVariants: { variant: "default" },
});

function Empty({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof emptyVariants>) {
  return (
    <div
      data-slot="empty"
      className={cn(emptyVariants({ variant }), className)}
      {...props}
    />
  );
}

function EmptyTitle({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="empty-title" className={cn("font-medium", className)} {...props} />;
}

function EmptyDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn("max-w-sm text-sm text-balance text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Empty, EmptyDescription, EmptyTitle };
