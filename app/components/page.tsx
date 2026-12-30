import type { ComponentProps, ReactNode } from "react";

export function Page({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-page space-y-5">
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  );
}

function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pb-2">
      <div>
        <PageTitle>{title}</PageTitle>
        <p className="mt-1.5 max-w-prose text-muted-foreground">{description}</p>
      </div>
      {actions}
    </header>
  );
}

export function PageTitle(props: ComponentProps<"h1">) {
  return (
    <h1
      className="text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl"
      {...props}
    />
  );
}
