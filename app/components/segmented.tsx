import { Link, useSearchParams } from "react-router";
import { Button } from "~/components/ui/button";
import { ButtonGroup } from "~/components/ui/button-group";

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
    <ButtonGroup variant="segmented" aria-label={label}>
      {options.map((option) => {
        const next = new URLSearchParams(searchParams);
        next.set(param, option.value);
        return (
          <Button key={option.value} asChild variant="segment" size="sm">
            <Link
              to={`?${next}`}
              replace
              preventScrollReset
              aria-current={option.value === value ? "true" : undefined}
            >
              {option.label}
            </Link>
          </Button>
        );
      })}
    </ButtonGroup>
  );
}
