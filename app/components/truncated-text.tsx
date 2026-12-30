import { cva, type VariantProps } from "class-variance-authority";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { TextLink } from "~/components/text-link";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/tooltip";

const truncatedTextVariants = cva(
  "block w-fit max-w-full rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
  {
    variants: {
      variant: {
        default: "pointer-fine:truncate",
        /**
         * Table columns grow with their text, so they need a limit. In a narrow
         * window the name wraps, to leave room for the other columns.
         */
        cell: "sm:max-w-72 sm:pointer-fine:truncate",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

/**
 * Keeps a name on one line. If it does not fit, hovering or focusing it shows
 * all of it. Touch screens cannot hover, so there the name wraps instead.
 * Screen readers always get the full name, because only CSS cuts it.
 */
export function TruncatedText({
  children,
  variant,
  link,
}: VariantProps<typeof truncatedTextVariants> & {
  children: string;
  /** Makes the name a link. */
  link?: Omit<ComponentProps<typeof TextLink>, "children" | "size" | "className">;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const setRef = (element: HTMLElement | null) => {
    ref.current = element;
  };
  const [isCut, setIsCut] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setIsCut(element.scrollWidth > element.clientWidth)
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [children]);

  const className = truncatedTextVariants({ variant });
  return (
    <Tooltip open={isOpen && isCut} onOpenChange={setIsOpen}>
      <TooltipTrigger asChild>
        {link ? (
          <TextLink ref={setRef} size="text" className={className} {...link}>
            {children}
          </TextLink>
        ) : (
          <span ref={setRef} tabIndex={isCut ? 0 : undefined} className={className}>
            {children}
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  );
}
