import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  DashboardSummarySearcher,
  type DashboardSummary,
} from "~/.server/material-stock/application/dashboard/dashboard-summary-searcher";
import { EmptyState, Page } from "~/components/page";
import { SalesChart } from "~/components/sales-chart";
import { buttonVariants } from "~/components/ui/button";
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatShortDate,
  formatWholeMoney,
  pluralize,
} from "~/lib/format";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [
    { title: "Dashboard · Material Stock" },
    {
      name: "description",
      content:
        "Stock, costs and production planning for small makers who sell on Shopify.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  return container.get(DashboardSummarySearcher).search(new Date());
}

const LIST_LIMIT = 5;

export default function Dashboard({ loaderData: summary }: Route.ComponentProps) {
  return (
    <Page
      title="Dashboard"
      description="What you can build today, what is running out, and how sales are going."
      actions={
        <Link to="/planner" className={buttonVariants()}>
          Plan production <ArrowRight aria-hidden />
        </Link>
      }
    >
      <Figures summary={summary} />
      <div className="grid gap-6 lg:grid-cols-5">
        <section aria-label="Sales" className="panel lg:col-span-3">
          <SalesChart weeks={summary.weeklySales} />
        </section>
        <BuildCapacity variants={summary.buildCapacity} />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <RecentOrders orders={summary.recentOrders} />
        <MaterialsToReorder materials={summary.materialsToReorder} />
      </div>
    </Page>
  );
}

function Figures({ summary }: { summary: DashboardSummary }) {
  const { last30Days, previous30Days } = summary;
  const change = previous30Days.revenue
    ? (last30Days.revenue - previous30Days.revenue) / previous30Days.revenue
    : null;

  return (
    <dl className="panel grid grid-cols-2 gap-px overflow-hidden bg-border lg:grid-cols-4">
      <Figure
        label="Revenue, last 30 days"
        value={formatWholeMoney(last30Days.revenue)}
        detail={
          change === null
            ? "No earlier sales to compare"
            : `${formatPercent(Math.abs(change))} ${change < 0 ? "less" : "more"} than the 30 days before`
        }
      />
      <Figure
        label="Orders, last 30 days"
        value={formatNumber(last30Days.orderCount)}
        detail={`${formatNumber(previous30Days.orderCount)} in the 30 days before`}
      />
      <Figure
        label="Average material margin"
        value={
          summary.averageMarginRate === null
            ? "Unknown"
            : formatPercent(summary.averageMarginRate)
        }
        detail={`Across ${pluralize(summary.costedVariantCount, "costed variant")}`}
      />
      <Figure
        label="Stock value"
        value={formatWholeMoney(summary.stockValue)}
        detail={`${pluralize(summary.materialCount, "raw material")}, at unit cost`}
      />
    </dl>
  );
}

function Figure({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="bg-card p-4 sm:p-5">
      <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
      <dd className="mt-1.5 text-2xl font-semibold tracking-tight">{value}</dd>
      <dd className="mt-1 text-xs text-muted-foreground">{detail}</dd>
    </div>
  );
}

function Panel({
  title,
  link,
  className,
  children,
}: {
  title: string;
  link: { to: string; label: string };
  className: string;
  children: ReactNode;
}) {
  return (
    <section className={`panel overflow-hidden ${className}`}>
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-semibold">{title}</h2>
        <Link
          to={link.to}
          className="rounded text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {link.label}
        </Link>
      </div>
      {children}
    </section>
  );
}

const ROW = "flex items-center justify-between gap-4 px-4 py-3 text-sm sm:px-5";

function BuildCapacity({
  variants,
}: {
  variants: DashboardSummary["buildCapacity"];
}) {
  return (
    <Panel
      title="Lowest build capacity"
      link={{ to: "/products", label: "All products" }}
      className="lg:col-span-2"
    >
      {variants.length === 0 ? (
        <EmptyState title="No bills of materials yet">
          Link materials to a variant to see how many you can build.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border">
          {variants.slice(0, LIST_LIMIT).map((variant) => (
            <li key={variant.id} className={ROW}>
              <div className="min-w-0">
                <p className="font-medium">
                  {variant.productName}, {variant.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  Limited by {variant.capacity?.bottleneck.name.toLowerCase()}
                </p>
              </div>
              <p className="shrink-0 whitespace-nowrap text-muted-foreground">
                <span className="text-base font-semibold tabular-nums text-foreground">
                  {formatNumber(variant.capacity?.units ?? 0)}
                </span>{" "}
                {variant.capacity?.units === 1 ? "unit" : "units"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function RecentOrders({ orders }: { orders: DashboardSummary["recentOrders"] }) {
  return (
    <Panel
      title="Recent orders"
      link={{ to: "/orders", label: "All orders" }}
      className="lg:col-span-3"
    >
      {orders.length === 0 ? (
        <EmptyState title="No orders yet">
          Orders appear here after you sync them from Shopify.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className={ROW}>
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {order.customer?.displayName ?? "Guest"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.orderNumber}, {formatShortDate(order.createdAt)}
                </p>
              </div>
              <p className="font-medium tabular-nums">
                {formatMoney(order.totalPrice)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function MaterialsToReorder({
  materials,
}: {
  materials: DashboardSummary["materialsToReorder"];
}) {
  return (
    <Panel
      title="Materials to reorder"
      link={{ to: "/materials", label: "All materials" }}
      className="lg:col-span-2"
    >
      {materials.length === 0 ? (
        <EmptyState title="Stock looks good">
          Every material is above its reorder point.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border">
          {materials.slice(0, LIST_LIMIT).map((material) => (
            <li key={material.id} className={ROW}>
              <div className="min-w-0">
                <p className="truncate font-medium">{material.name}</p>
                <p className="text-xs text-muted-foreground">
                  Reorder at {formatNumber(material.reorderPoint)}
                </p>
              </div>
              <span className="badge badge-warning">
                {formatNumber(material.stock)} left
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
