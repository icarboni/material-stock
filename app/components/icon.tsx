import { Package, type LucideIcon } from "lucide-react";
import { cn } from "cn";

/** An icon beside a name or a number. */
export function Icon({ icon: Shape, className }: { icon: LucideIcon; className?: string }) {
  return (
    <Shape
      aria-hidden
      strokeWidth={1.8}
      className={cn("size-5 shrink-0 text-secondary-foreground", className)}
    />
  );
}

/** Stands for any product, whatever its name. */
export const ProductIcon = () => <Icon icon={Package} />;
