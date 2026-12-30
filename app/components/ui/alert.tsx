import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const alertVariants = cva("w-full rounded-lg border px-4 py-3 text-sm has-[>svg]:flex has-[>svg]:gap-3 [&>svg]:size-5 [&>svg]:shrink-0", {
  variants: {
    variant: {
      default: "bg-muted [&>svg]:text-secondary-foreground",
      success: "border-success/30 bg-success-muted [&>svg]:text-success",
      destructive: "border-destructive/30 bg-destructive-muted [&>svg]:text-destructive",
    },
  },
  defaultVariants: { variant: "default" },
});

function Alert({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      // Only problems interrupt a screen reader.
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 data-slot="alert-title" className={cn("font-semibold", className)} {...props} />;
}

function AlertDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-description"
      className={cn("mt-1 text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Alert, AlertDescription, AlertTitle };
