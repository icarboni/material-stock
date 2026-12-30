import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  {
    variants: {
      variant: {
        default:
          "bg-primary font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover active:translate-y-px",
        outline:
          "border bg-card font-semibold shadow-xs hover:bg-accent active:translate-y-px",
        ghost: "text-secondary-foreground hover:bg-accent",
        /** Looks like the text around it, such as the heading of a sortable column. */
        plain: "hover:text-foreground",
        /** One choice in a segmented ButtonGroup. The chosen one has aria-current. */
        segment:
          "font-medium text-muted-foreground hover:text-foreground aria-[current=true]:bg-card aria-[current=true]:text-foreground aria-[current=true]:shadow-xs",
        link: "font-medium text-secondary-foreground underline-offset-4 hover:underline",
        /** A link in the text's own colour, for names in lists. */
        "link-subtle": "font-medium underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10.5 rounded-md px-4 text-sm",
        sm: "h-8.5 rounded-md px-3 text-sm",
        icon: "size-10.5 rounded-md",
        /** Takes no space of its own, for links in text and tables. */
        inline:
          "gap-1 rounded-sm text-left whitespace-normal [&_svg:not([class*='size-'])]:size-3.5",
        /** Flows like text, so it can be cut off or wrap. */
        text: "block text-left whitespace-normal",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button };
