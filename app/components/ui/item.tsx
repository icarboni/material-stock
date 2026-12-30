import type { ComponentProps } from "react";
import { cn } from "cn";

/** A list whose rows reach the edges of a card. */
function ItemGroup({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="item-group" className={cn("divide-y", className)} {...props} />;
}

function Item({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="item"
      className={cn("flex items-center justify-between gap-4 px-card py-3", className)}
      {...props}
    />
  );
}

function ItemContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn("flex min-w-0 flex-col items-start gap-0.5", className)}
      {...props}
    />
  );
}

function ItemTitle({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="item-title" className={cn("max-w-full font-medium", className)} {...props} />;
}

function ItemDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function ItemActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("shrink-0 font-semibold whitespace-nowrap", className)}
      {...props}
    />
  );
}

export { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle };
