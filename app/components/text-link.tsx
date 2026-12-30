import type { ComponentProps } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";

/** A link in text, a list or a table. */
export function TextLink({
  variant = "link",
  size = "inline",
  ...props
}: ComponentProps<typeof Link> & {
  variant?: "link" | "link-subtle";
  size?: "inline" | "text";
}) {
  return (
    <Button asChild variant={variant} size={size}>
      <Link {...props} />
    </Button>
  );
}
