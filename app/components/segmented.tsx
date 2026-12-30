import { Link, useSearchParams } from "react-router";
import { cn } from "~/lib/utils";

/** A choice kept in the URL, so a view can be shared and works without JavaScript. */
export function Segmented<T extends string>({
  label,
  param,
  value,
  options,
}: {
  /** Describes the choice to screen readers. */
  label: string;
  param: string;
  value: T;
  options: { value: T; label: string }[];
}) {
  const [searchParams] = useSearchParams();

  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md bg-muted p-0.5">
      {options.map((option) => {
        const next = new URLSearchParams(searchParams);
        next.set(param, option.value);
        const isCurrent = option.value === value;
        return (
          <Link
            key={option.value}
            to={`?${next}`}
            replace
            preventScrollReset
            aria-current={isCurrent ? "true" : undefined}
            className={cn(
              "rounded px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
              isCurrent
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
