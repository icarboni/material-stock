import { ArrowRight, Download, Package, Receipt, ShoppingBag, Wallet } from "lucide-react";
import { Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  parsePeriod,
  SalesAnalyst,
  type SalesAnalysis,
} from "~/.server/material-stock/application/analytics/sales-analyst";
import type { SlowMover } from "~/.server/material-stock/domain/sales/product-sales";
import { BarList, type BarItem } from "~/components/charts/bar-list";
import { ShareRing } from "~/components/charts/share-ring";
import { TrendChart } from "~/components/charts/trend-chart";
import { EmptyState, Notice, Page } from "~/components/page";
import { Figure, Figures, Panel } from "~/components/panel";
import { Segmented } from "~/components/segmented";
import { buttonVariants } from "~/components/ui/button";
import {
  formatDate,
  formatMoney,
  formatNumber,
  formatRange,
  formatShortDate,
  formatWholeMoney,
  pluralize,
} from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import { productPath } from "~/lib/paths";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [pageTitle("Analytics")];
}

type Measure = "units" | "revenue";
type Grouping = "product" | "variant";

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  const params = new URL(request.url).searchParams;
  const analysis = await container
    .get(SalesAnalyst)
    .analyse(parsePeriod(params.get("days")), new Date());
  const measure: Measure = params.get("by") === "revenue" ? "revenue" : "units";
  const grouping: Grouping = params.get("group") === "variant" ? "variant" : "product";
  return { analysis, measure, grouping };
}

const RANKED = 6;
const SLOW_MOVERS = 5;

export default function Analytics({
  loaderData: { analysis, measure, grouping },
}: Route.ComponentProps) {
  const { period, totals, ordersWithoutItems, products } = analysis;
  const bestSeller = products.reduce((best, product) =>
    product.units > best.units ? product : best
  , { name: "", units: 0 });

  return (
    <Page
      title={bestSeller.units > 0 ? `${bestSeller.name} is your best seller` : "Analytics"}
      description="What sells, what it earns after materials, and what is standing still."
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="Period"
            param="days"
            value={String(period)}
            options={[
              { value: "30", label: "30 days" },
              { value: "90", label: "90 days" },
              { value: "365", label: "12 months" },
            ]}
          />
          <a
            href={`/api/export/sales?days=${period}`}
            download
            className={buttonVariants({ variant: "outline" })}
          >
            <Download aria-hidden /> Export CSV
          </a>
        </div>
      }
    >
      {ordersWithoutItems > 0 && (
        <Notice tone="neutral">
          {pluralize(ordersWithoutItems, "order")} from before products were
          recorded {ordersWithoutItems === 1 ? "is" : "are"} not included. Sync
          your <Link to="/orders" className="text-link">orders</Link> again to add them.
        </Notice>
      )}
      <Totals analysis={analysis} />
      {totals.units === 0 ? (
        <div className="panel">
          <EmptyState title="No sales in this period">
            Choose a longer period, or sync your orders from Shopify.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-5">
            <Revenue analysis={analysis} />
            <Panel title="Share of sales" className="lg:col-span-2">
              <ShareRing shares={analysis.shares} total={totals.revenue} />
            </Panel>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <BestSellers analysis={analysis} measure={measure} grouping={grouping} />
            <MostProfitable analysis={analysis} />
          </div>
          <SlowMovers slowMovers={analysis.slowMovers} />
        </>
      )}
      <p className="text-xs text-muted-foreground">
        Revenue is the price paid for products after discounts, without
        shipping. Cancelled orders and refunded units are left out. Profit
        subtracts today's cost of the materials, before labour, fees and
        shipping.
      </p>
    </Page>
  );
}

function Totals({ analysis: { totals, change } }: { analysis: SalesAnalysis }) {
  const compared = change ? "Compared with the period before" : "No earlier period to compare";

  return (
    <Figures>
      <Figure
        icon={ShoppingBag}
        label="Product sales"
        value={formatWholeMoney(totals.revenue)}
        change={change?.revenue}
        detail={compared}
      />
      <Figure
        icon={Package}
        label="Units sold"
        value={formatNumber(totals.units)}
        change={change?.units}
        detail={compared}
      />
      <Figure
        icon={Wallet}
        label="Profit after materials"
        value={formatWholeMoney(totals.profit)}
        change={change?.profit}
        detail={
          totals.revenueWithoutCost > 0
            ? `Leaves out ${formatMoney(totals.revenueWithoutCost)} of sales with unknown cost`
            : "Before labour, fees and shipping"
        }
      />
      <Figure
        icon={Receipt}
        label="Sales per order"
        value={totals.orderCount > 0 ? formatMoney(totals.revenue / totals.orderCount) : "None"}
        detail={`Across ${pluralize(totals.orderCount, "order")}`}
      />
    </Figures>
  );
}

function Revenue({ analysis: { trend, period } }: { analysis: SalesAnalysis }) {
  const toSeries = (points: SalesAnalysis["trend"]["current"]) =>
    points.map(({ start, end, revenue }) => ({
      label: formatRange(start, end),
      value: revenue,
    }));
  const interval = { 30: "Per day", 90: "Per six days", 365: "Per month, counted back from today" }[period];

  return (
    <Panel
      title="Revenue over time"
      description={interval}
      className="flex flex-col lg:col-span-3"
      actions={
        <div aria-hidden className="flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-chart-line" /> This period
          </span>
          {trend.previous && (
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-chart-previous" /> Before
            </span>
          )}
        </div>
      }
    >
      <div className="flex min-h-72 flex-1 flex-col px-panel pb-5 pt-4">
        <TrendChart
          label="Revenue over time"
          current={toSeries(trend.current)}
          previous={trend.previous && toSeries(trend.previous)}
          formatValue={formatMoney}
          formatTick={formatWholeMoney}
          start={formatShortDate(trend.current[0].start)}
          end="Today"
        />
      </div>
    </Panel>
  );
}

function BestSellers({
  analysis: { products, variants },
  measure,
  grouping,
}: {
  analysis: SalesAnalysis;
  measure: Measure;
  grouping: Grouping;
}) {
  const items = grouping === "product" ? products.map(productItem) : variants.map(variantItem);

  return (
    <Panel
      title="Best sellers"
      actions={
        <div className="flex flex-wrap gap-2">
          <Segmented
            label="Rank by"
            param="by"
            value={measure}
            options={[
              { value: "units", label: "Units" },
              { value: "revenue", label: "Revenue" },
            ]}
          />
          <Segmented
            label="Show"
            param="group"
            value={grouping}
            options={[
              { value: "product", label: "Products" },
              { value: "variant", label: "Variants" },
            ]}
          />
        </div>
      }
    >
      <BarList
        showProductIcons
        label={`Best sellers by ${measure}`}
        items={items
          .filter(({ units }) => units > 0)
          .sort((a, b) => b[measure] - a[measure])
          .slice(0, RANKED)
          .map((item) => ({ ...item, value: item[measure] }))}
        formatValue={
          measure === "units" ? (units) => pluralize(units, "unit") : formatMoney
        }
      />
    </Panel>
  );
}

function MostProfitable({ analysis: { products } }: { analysis: SalesAnalysis }) {
  const sold = products.filter(({ units }) => units > 0).map(productItem);
  return (
    <Panel
      title="Most profitable"
      description="Before labour, fees and shipping"
    >
      <BarList
        showProductIcons
        label="Products by profit after materials"
        items={sold
          .map((item): BarItem => ({ ...item, value: item.profit }))
          .sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity))
          .slice(0, RANKED)}
        formatValue={formatMoney}
      />
    </Panel>
  );
}

const productItem = ({ id, productId, name, units, revenue, profit }: SalesAnalysis["products"][number]) => ({
  id,
  name,
  detail: productId ? undefined : "(removed from the shop)",
  to: productId ? productPath(productId) : undefined,
  units,
  revenue,
  profit,
});

const variantItem = ({ id, productId, productName, variantName, units, revenue, profit }: SalesAnalysis["variants"][number]) => ({
  id,
  name: productName,
  detail: variantName,
  to: productId ? productPath(productId) : undefined,
  units,
  revenue,
  profit,
});

function SlowMovers({ slowMovers }: { slowMovers: SlowMover[] }) {
  return (
    <Panel
      title="Slow movers"
      description="Sold less than half as much as the average variant in this period"
    >
      {slowMovers.length === 0 ? (
        <EmptyState title="Nothing is standing still">
          Every variant sells at a similar pace.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <caption className="sr-only">Slow movers</caption>
            <thead>
              <tr>
                <th scope="col">Variant</th>
                <th scope="col" className="numeric">Units</th>
                <th scope="col" className="numeric hidden sm:table-cell">Revenue</th>
                <th scope="col" className="numeric">Last sold</th>
                <th scope="col" className="hidden sm:table-cell">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {slowMovers.slice(0, SLOW_MOVERS).map((variant) => (
                <tr key={variant.id}>
                  <th scope="row" className="font-normal">
                    <span className="font-medium">{variant.productName}</span>
                    <span className="block text-xs text-muted-foreground">
                      {variant.variantName}
                    </span>
                  </th>
                  <td className="numeric">{formatNumber(variant.units)}</td>
                  <td className="numeric hidden sm:table-cell">
                    {formatMoney(variant.revenue)}
                  </td>
                  <td className="numeric whitespace-nowrap">
                    {variant.lastSoldAt ? formatDate(variant.lastSoldAt) : "Never"}
                  </td>
                  <td className="hidden text-right sm:table-cell">
                    {variant.productId && (
                      <Link
                        to={productPath(variant.productId, variant.id)}
                        className="text-link inline-flex items-center gap-1 text-sm"
                      >
                        Details
                        <span className="sr-only"> of {variant.productName}</span>
                        <ArrowRight aria-hidden size={14} />
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
