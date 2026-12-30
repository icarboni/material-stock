import { CalendarDays, Layers, Percent, ShoppingBag, Wallet } from "lucide-react";
import { Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  DashboardSummarySearcher,
  type DashboardSummary,
} from "~/.server/material-stock/application/dashboard/dashboard-summary-searcher";
import { ChartCard } from "~/components/chart-card";
import { BarList } from "~/components/charts/bar-list";
import { ColumnChart } from "~/components/charts/column-chart";
import { EmptyState } from "~/components/empty-state";
import { MetricCard, MetricGrid } from "~/components/metric-card";
import { Page } from "~/components/page";
import { SectionCard } from "~/components/section-card";
import { ForecastBadge } from "~/components/stock-status";
import { TruncatedText } from "~/components/truncated-text";
import { Button } from "~/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "~/components/ui/item";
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
        <Button asChild>
          <Link to="/planner">
            <CalendarDays aria-hidden /> Plan production
          </Link>
        </Button>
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
    <MetricGrid>
      <MetricCard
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
      <MetricCard
        icon={ShoppingBag}
        label="Orders, last 30 days"
        value={formatNumber(last30Days.orderCount)}
        detail={`${formatNumber(previous30Days.orderCount)} in the 30 days before`}
      />
      <MetricCard
        icon={Percent}
        label="Average material margin"
        value={
          summary.averageMarginRate === null
            ? "Unknown"
            : formatPercent(summary.averageMarginRate)
        }
        detail={`Across ${pluralize(summary.costedVariantCount, "costed variant")}`}
      />
      <MetricCard
        icon={Layers}
        label="Stock value"
        value={formatWholeMoney(summary.stockValue)}
        detail={`${pluralize(summary.materialCount, "raw material")}, at unit cost`}
      />
    </MetricGrid>
  );
}

function BuildCapacity({
  variants,
}: {
  variants: DashboardSummary["buildCapacity"];
}) {
  return (
    <SectionCard
      title="Build capacity"
      description="What you can make least of today"
      link={{ to: "/products", label: "Products" }}
    >
      {variants.length === 0 ? (
        <EmptyState title="No bills of materials yet">
          Link materials to a variant to see how many you can build.
        </EmptyState>
      ) : (
        <ItemGroup>
          {variants.slice(0, LIST_LIMIT).map((variant) => (
            <Item key={variant.id}>
              <ItemContent>
                <ItemTitle>
                  <TruncatedText>{`${variant.productName}, ${variant.name}`}</TruncatedText>
                </ItemTitle>
                <ItemDescription>
                  Limited by {variant.capacity?.bottleneck.name.toLowerCase()}
                </ItemDescription>
              </ItemContent>
              <ItemActions>{pluralize(variant.capacity?.units ?? 0, "unit")}</ItemActions>
            </Item>
          ))}
        </ItemGroup>
      )}
    </SectionCard>
  );
}

function RecentOrders({ orders }: { orders: DashboardSummary["recentOrders"] }) {
  return (
    <SectionCard title="Recent orders" link={{ to: "/orders", label: "Orders" }}>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet">
          Orders appear here after you sync them from Shopify.
        </EmptyState>
      ) : (
        <ItemGroup>
          {orders.map((order) => (
            <Item key={order.id}>
              <ItemContent>
                <ItemTitle>
                  <TruncatedText>{order.customer?.displayName ?? "Guest"}</TruncatedText>
                </ItemTitle>
                <ItemDescription>
                  {order.orderNumber}, {formatShortDate(order.createdAt)}
                </ItemDescription>
              </ItemContent>
              <ItemActions>{formatMoney(order.totalPrice)}</ItemActions>
            </Item>
          ))}
        </ItemGroup>
      )}
    </SectionCard>
  );
}

function Sales({ weeks }: { weeks: DashboardSummary["weeklySales"] }) {
  return (
    <ChartCard
      title="Sales per week"
      description="Orders including shipping, the last 12 weeks"
      link={{ to: "/analytics", label: "Analytics" }}
      className="lg:col-span-3"
      empty={
        weeks.every(({ orderCount }) => orderCount === 0) && {
          title: "No sales in the last 12 weeks",
          description: "Orders appear here after you sync them from Shopify.",
        }
      }
    >
      <ColumnChart
        label="Sales per week"
        columns={weeks.map(({ start, revenue, orderCount }) => ({
          tick: formatShortDate(start),
          label: `Week of ${formatShortDate(start)}`,
          value: revenue,
          detail: `${formatMoney(revenue)}, ${pluralize(orderCount, "order")}`,
        }))}
        formatTick={formatWholeMoney}
      />
    </ChartCard>
  );
}

function TopSellers({ products }: { products: DashboardSummary["topSellers"] }) {
  return (
    <SectionCard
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
    </SectionCard>
  );
}

function RunningOut({ materials }: { materials: DashboardSummary["runningOut"] }) {
  return (
    <SectionCard
      title="Running out"
      link={{ to: "/purchasing", label: "What to buy" }}
      className="lg:col-span-2"
    >
      {materials.length === 0 ? (
        <EmptyState title="Stock looks good">
          Every material lasts long enough for now.
        </EmptyState>
      ) : (
        <ItemGroup>
          {materials.slice(0, LIST_LIMIT).map(({ materialId, name, stock, daysLeft, status }) => (
            <Item key={materialId}>
              <ItemContent>
                <ItemTitle>
                  <TruncatedText link={{ to: stockPath(materialId), variant: "link-subtle" }}>
                    {name}
                  </TruncatedText>
                </ItemTitle>
                <ItemDescription>
                  {formatNumber(stock)} left
                  {daysLeft !== null && `, lasts ${formatDaysLeft(daysLeft).toLowerCase()}`}
                </ItemDescription>
              </ItemContent>
              <ForecastBadge status={status} />
            </Item>
          ))}
        </ItemGroup>
      )}
    </SectionCard>
  );
}
