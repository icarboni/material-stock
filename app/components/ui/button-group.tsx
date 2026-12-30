import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonGroupVariants = cva("flex w-fit", {
  variants: {
    variant: {
      default: "flex-wrap items-center gap-3",
      segmented: "rounded-md bg-muted p-0.5",
    },
  },
  defaultVariants: { variant: "default" },
});

function ButtonGroup({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(buttonGroupVariants({ variant }), className)}
      {...props}
    />
  );
}

export { ButtonGroup };
