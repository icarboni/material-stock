import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const tableVariants = cva("w-full text-left", {
  variants: {
    size: {
      default: "",
      sm: "text-xs [&_td]:py-1.5 [&_th]:py-1.5",
    },
  },
  defaultVariants: { size: "default" },
});

function Table({
  className,
  size,
  ...props
}: ComponentProps<"table"> & VariantProps<typeof tableVariants>) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        data-slot="table"
        className={cn(tableVariants({ size }), className)}
        {...props}
      />
    </div>
  );
}

/** Names the table for screen readers. The heading above it does so for others. */
function TableCaption(props: ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className="sr-only" {...props} />;
}

function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("border-b text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  );
}

const tableRowVariants = cva("border-b last:border-b-0", {
  variants: {
    variant: {
      default: "transition-colors hover:bg-muted/50",
      /** Heads a group of rows. */
      group: "bg-muted/50 [&>th]:font-semibold",
    },
  },
  defaultVariants: { variant: "default" },
});

function TableRow({
  className,
  variant,
  ...props
}: ComponentProps<"tr"> & VariantProps<typeof tableRowVariants>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(tableRowVariants({ variant }), className)}
      {...props}
    />
  );
}

const cellVariants = cva("px-3 py-3 align-middle first:pl-card last:pr-card", {
  variants: {
    align: { left: "text-left", right: "text-right" },
  },
  defaultVariants: { align: "left" },
});

/** The heading of a column, or of a row with scope="row" or "rowgroup". */
function TableHead({
  className,
  align,
  scope = "col",
  ...props
}: Omit<ComponentProps<"th">, "align"> & VariantProps<typeof cellVariants>) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(cellVariants({ align }), "font-medium", className)}
      {...props}
    />
  );
}

function TableCell({
  className,
  align,
  ...props
}: Omit<ComponentProps<"td">, "align"> & VariantProps<typeof cellVariants>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(cellVariants({ align }), className)}
      {...props}
    />
  );
}

export { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow };
