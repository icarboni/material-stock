import type { ReactNode } from "react";
import { TextLink } from "~/components/text-link";
import { Card, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "cn";

/** A titled part of a page. */
export function SectionCard({
  title,
  description,
  link,
  actions,
  id,
  className,
  children,
}: {
  title: string;
  description?: string;
  link?: { to: string; label: string };
  actions?: ReactNode;
  /** Makes it a target for links from other pages. */
  id?: string;
  /** For its place in the page's layout. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card asChild className={cn("scroll-mt-24 lg:scroll-mt-6", className)}>
      <section id={id} aria-label={title}>
        <CardHeader>
          <div className={link && "min-w-0 flex-1"}>
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {actions}
          {link && <TextLink to={link.to}>{link.label}</TextLink>}
        </CardHeader>
        {children}
      </section>
    </Card>
  );
}
