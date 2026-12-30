import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

const cardVariants = cva(
  "overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs",
  {
    variants: {
      variant: {
        default: "flex flex-col",
        metric: "p-3.5 sm:p-5",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

function Card({
  className,
  variant,
  asChild = false,
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="card"
      className={cn(cardVariants({ variant }), className)}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-card pt-5 pb-2",
        className
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      data-slot="card-title"
      className={cn("text-lg leading-snug font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("mt-0.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

const cardContentVariants = cva("", {
  variants: {
    variant: {
      default: "px-card pt-3 pb-5",
      /** Tables and lists reach the edges of the card. */
      flush: "",
    },
  },
  defaultVariants: { variant: "default" },
});

function CardContent({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof cardContentVariants>) {
  return (
    <div
      data-slot="card-content"
      className={cn(cardContentVariants({ variant }), className)}
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t px-card py-3 text-xs text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
