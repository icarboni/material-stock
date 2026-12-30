import { CalendarDays, Layers, Percent, ShoppingBag, Wallet } from "lucide-react";
import { Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  DashboardSummarySearcher,
  type DashboardSummary,
} from "~/.server/material-stock/application/dashboard/dashboard-summary-searcher";
import { EmptyState, Page } from "~/components/page";
import { BarList } from "~/components/charts/bar-list";
import { ColumnChart } from "~/components/charts/column-chart";
import { ForecastBadge } from "~/components/forecast-status";
import { Figure, Figures, Panel } from "~/components/panel";
import { buttonVariants } from "~/components/ui/button";
import {
  formatDaysLeft,
  formatMoney,
  formatNumber,
  formatPercent,
  formatShortDate,
  formatWholeMoney,
  pluralize,
} from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import { productPath, stockPath } from "~/lib/paths";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [
    pageTitle("Home"),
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

export default function Home({ loaderData: summary }: Route.ComponentProps) {
  return (
    <Page
      title="Home"
      description="What sells, what is running out, and what you can build today."
      actions={
        <Link to="/planner" className={buttonVariants()}>
          <CalendarDays aria-hidden /> Plan production
        </Link>
      }
    >
      <Totals summary={summary} />
      <div className="grid gap-5 lg:grid-cols-5">
        <Sales weeks={summary.weeklySales} />
        <RunningOut materials={summary.runningOut} />
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[1.3fr_1fr_1fr]">
        <TopSellers products={summary.topSellers} />
        <BuildCapacity variants={summary.buildCapacity} />
        <RecentOrders orders={summary.recentOrders} />
      </div>
    </Page>
  );
}

function Totals({ summary }: { summary: DashboardSummary }) {
  const { last30Days, previous30Days } = summary;
  const change = previous30Days.revenue
    ? (last30Days.revenue - previous30Days.revenue) / previous30Days.revenue
    : null;

  return (
    <Figures>
      <Figure
        icon={Wallet}
        label="Revenue, last 30 days"
        value={formatWholeMoney(last30Days.revenue)}
        change={change}
        detail={
          change === null
            ? "No earlier sales to compare"
            : "Compared with the 30 days before"
        }
      />
      <Figure
        icon={ShoppingBag}
        label="Orders, last 30 days"
        value={formatNumber(last30Days.orderCount)}
        detail={`${formatNumber(previous30Days.orderCount)} in the 30 days before`}
      />
      <Figure
        icon={Percent}
        label="Average material margin"
        value={
          summary.averageMarginRate === null
            ? "Unknown"
            : formatPercent(summary.averageMarginRate)
        }
        detail={`Across ${pluralize(summary.costedVariantCount, "costed variant")}`}
      />
      <Figure
        icon={Layers}
        label="Stock value"
        value={formatWholeMoney(summary.stockValue)}
        detail={`${pluralize(summary.materialCount, "raw material")}, at unit cost`}
      />
    </Figures>
  );
}

const ROW = "flex items-center justify-between gap-4 px-panel py-3 text-sm";

function BuildCapacity({
  variants,
}: {
  variants: DashboardSummary["buildCapacity"];
}) {
  return (
    <Panel
      title="Build capacity"
      description="What you can make least of today"
      link={{ to: "/products", label: "Products" }}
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
      link={{ to: "/orders", label: "Orders" }}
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

function Sales({ weeks }: { weeks: DashboardSummary["weeklySales"] }) {
  return (
    <Panel
      title="Sales per week"
      description="Orders including shipping, the last 12 weeks"
      link={{ to: "/analytics", label: "Analytics" }}
      className="flex flex-col lg:col-span-3"
    >
      {weeks.every(({ orderCount }) => orderCount === 0) ? (
        <EmptyState title="No sales in the last 12 weeks">
          Orders appear here after you sync them from Shopify.
        </EmptyState>
      ) : (
        <div className="flex min-h-64 flex-1 flex-col px-panel pb-5 pt-4">
          <ColumnChart
            label="Sales per week"
            columns={weeks.map(({ start, revenue, orderCount }) => ({
              label: `Week of ${formatShortDate(start)}`,
              value: revenue,
              detail: `${formatMoney(revenue)}, ${pluralize(orderCount, "order")}`,
            }))}
            formatTick={formatWholeMoney}
            start={formatShortDate(weeks[0].start)}
            end="Today"
          />
        </div>
      )}
    </Panel>
  );
}

function TopSellers({ products }: { products: DashboardSummary["topSellers"] }) {
  return (
    <Panel
      title="Best sellers"
      description="Units sold in the last 30 days"
      link={{ to: "/analytics", label: "Analytics" }}
    >
      {products.length === 0 ? (
        <EmptyState title="Nothing sold in 30 days" />
      ) : (
        <BarList
          showProductIcons
          label="Best sellers in the last 30 days"
          items={products.map(({ id, productId, name, units }) => ({
            id,
            name,
            value: units,
            to: productId ? productPath(productId) : undefined,
          }))}
          formatValue={formatNumber}
        />
      )}
    </Panel>
  );
}

function RunningOut({ materials }: { materials: DashboardSummary["runningOut"] }) {
  return (
    <Panel
      title="Running out"
      link={{ to: "/purchasing", label: "What to buy" }}
      className="lg:col-span-2"
    >
      {materials.length === 0 ? (
        <EmptyState title="Stock looks good">
          Every material lasts long enough for now.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border">
          {materials.slice(0, LIST_LIMIT).map(({ materialId, name, stock, daysLeft, status }) => (
            <li key={materialId} className={ROW}>
              <div className="min-w-0">
                <Link to={stockPath(materialId)} className="font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
                  {name}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {formatNumber(stock)} left
                  {daysLeft !== null && `, lasts ${formatDaysLeft(daysLeft).toLowerCase()}`}
                </p>
              </div>
              <ForecastBadge status={status} />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
