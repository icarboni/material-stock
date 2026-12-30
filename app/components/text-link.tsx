import type { ComponentProps } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";

/** A link in text, a list or a table. */
export function TextLink({
  variant = "link",
  ...props
}: ComponentProps<typeof Link> & { variant?: "link" | "link-subtle" }) {
  return (
    <Button asChild variant={variant} size="inline">
      <Link {...props} />
    </Button>
  );
}
