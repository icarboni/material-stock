import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Button } from "./button";
import { Input } from "./input";

/** One bordered control made of an input with icons or buttons. */
function InputGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="input-group"
      className={cn(
        "flex h-10.5 min-w-0 items-center overflow-hidden rounded-md border border-input bg-background transition-[color,box-shadow] has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50",
        className
      )}
      {...props}
    />
  );
}

function InputGroupAddon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-addon"
      className={cn("pl-3 text-muted-foreground [&>svg]:size-4", className)}
      {...props}
    />
  );
}

function InputGroupButton(props: Omit<ComponentProps<typeof Button>, "variant" | "size">) {
  return <Button type="button" variant="ghost" size="icon" {...props} />;
}

const inputGroupInputVariants = cva(
  "border-0 bg-transparent focus-visible:ring-0",
  {
    variants: {
      variant: {
        default: "",
        /** A short number between two buttons, without the browser's own arrows. */
        stepper:
          "w-12 px-0 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

function InputGroupInput({
  className,
  variant,
  ...props
}: ComponentProps<"input"> & VariantProps<typeof inputGroupInputVariants>) {
  return (
    <Input className={cn(inputGroupInputVariants({ variant }), className)} {...props} />
  );
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput };
