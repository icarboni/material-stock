import { ArrowRight, Package, Receipt, ShoppingBag, Wallet } from "lucide-react";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  parsePeriod,
  SalesAnalyst,
  type SalesAnalysis,
} from "~/.server/material-stock/application/analytics/sales-analyst";
import type { SlowMover } from "~/.server/material-stock/domain/sales/product-sales";
import { ChartCard } from "~/components/chart-card";
import { BarList, type BarItem } from "~/components/charts/bar-list";
import { ShareRing } from "~/components/charts/share-ring";
import { TrendChart, trendConfig } from "~/components/charts/trend-chart";
import { DownloadButton } from "~/components/download-button";
import { EmptyState } from "~/components/empty-state";
import { MetricCard, MetricGrid } from "~/components/metric-card";
import { Page } from "~/components/page";
import { SectionCard } from "~/components/section-card";
import { Segmented } from "~/components/segmented";
import { Note, Text } from "~/components/text";
import { TextLink } from "~/components/text-link";
import { TruncatedText } from "~/components/truncated-text";
import { Alert } from "~/components/ui/alert";
import { ButtonGroup } from "~/components/ui/button-group";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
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
        <ButtonGroup>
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
          <DownloadButton href={`/api/export/sales?days=${period}`}>Export CSV</DownloadButton>
        </ButtonGroup>
      }
    >
      {ordersWithoutItems > 0 && (
        <Alert>
          {pluralize(ordersWithoutItems, "order")} from before products were
          recorded {ordersWithoutItems === 1 ? "is" : "are"} not included. Sync
          your <TextLink to="/orders">orders</TextLink> again to add them.
        </Alert>
      )}
      <Totals analysis={analysis} />
      {totals.units === 0 ? (
        <EmptyState variant="card" title="No sales in this period">
          Choose a longer period, or sync your orders from Shopify.
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-5">
            <Revenue analysis={analysis} />
            <SectionCard title="Share of sales" className="lg:col-span-2">
              <ShareRing shares={analysis.shares} total={totals.revenue} />
            </SectionCard>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <BestSellers analysis={analysis} measure={measure} grouping={grouping} />
            <MostProfitable analysis={analysis} />
          </div>
          <SlowMovers slowMovers={analysis.slowMovers} />
        </>
      )}
      <Note>
        Revenue is the price paid for products after discounts, without
        shipping. Cancelled orders and refunded units are left out. Profit
        subtracts today's cost of the materials, before labour, fees and
        shipping.
      </Note>
    </Page>
  );
}

function Totals({ analysis: { totals, change } }: { analysis: SalesAnalysis }) {
  const compared = change ? "Compared with the period before" : "No earlier period to compare";

  return (
    <MetricGrid>
      <MetricCard
        icon={ShoppingBag}
        label="Product sales"
        value={formatWholeMoney(totals.revenue)}
        change={change?.revenue}
        detail={compared}
      />
      <MetricCard
        icon={Package}
        label="Units sold"
        value={formatNumber(totals.units)}
        change={change?.units}
        detail={compared}
      />
      <MetricCard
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
      <MetricCard
        icon={Receipt}
        label="Sales per order"
        value={totals.orderCount > 0 ? formatMoney(totals.revenue / totals.orderCount) : "None"}
        detail={`Across ${pluralize(totals.orderCount, "order")}`}
      />
    </MetricGrid>
  );
}

function Revenue({ analysis: { trend, period } }: { analysis: SalesAnalysis }) {
  const interval = { 30: "Per day", 90: "Per six days", 365: "Per month, counted back from today" }[period];
  const { current, previous } = trend;

  return (
    <ChartCard
      title="Revenue over time"
      description={interval}
      className="lg:col-span-3"
      legend={trendConfig(previous !== null)}
    >
      <TrendChart
        label="Revenue over time"
        points={current.map(({ start, end, revenue }, index) => ({
          tick: period === 30 ? formatRange(start, end) : formatShortDate(start),
          label: formatRange(start, end),
          current: revenue,
          previous: previous?.[index].revenue,
          previousLabel: previous
            ? formatRange(previous[index].start, previous[index].end)
            : undefined,
        }))}
        formatValue={formatMoney}
        formatTick={formatWholeMoney}
      />
    </ChartCard>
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
    <SectionCard
      title="Best sellers"
      actions={
        <ButtonGroup>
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
        </ButtonGroup>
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
    </SectionCard>
  );
}

function MostProfitable({ analysis: { products } }: { analysis: SalesAnalysis }) {
  const sold = products.filter(({ units }) => units > 0).map(productItem);
  return (
    <SectionCard title="Most profitable" description="Before labour, fees and shipping">
      <BarList
        showProductIcons
        label="Products by profit after materials"
        items={sold
          .map((item): BarItem => ({ ...item, value: item.profit }))
          .sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity))
          .slice(0, RANKED)}
        formatValue={formatMoney}
      />
    </SectionCard>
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
    <SectionCard
      title="Slow movers"
      description="Sold less than half as much as the average variant in this period"
    >
      {slowMovers.length === 0 ? (
        <EmptyState title="Nothing is standing still">
          Every variant sells at a similar pace.
        </EmptyState>
      ) : (
        <Table>
          <TableCaption>Slow movers</TableCaption>
          <TableHeader>
            <tr>
              <TableHead>Variant</TableHead>
              <TableHead align="right">Units</TableHead>
              <TableHead align="right" className="max-sm:hidden">Revenue</TableHead>
              <TableHead align="right">Last sold</TableHead>
              <TableHead className="max-sm:hidden">
                <span className="sr-only">Details</span>
              </TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {slowMovers.slice(0, SLOW_MOVERS).map((variant) => (
              <TableRow key={variant.id}>
                <TableHead scope="row">
                  <TruncatedText variant="cell">{variant.productName}</TruncatedText>
                  <Text variant="detail">{variant.variantName}</Text>
                </TableHead>
                <TableCell align="right">{formatNumber(variant.units)}</TableCell>
                <TableCell align="right" className="max-sm:hidden">
                  {formatMoney(variant.revenue)}
                </TableCell>
                <TableCell align="right" className="whitespace-nowrap">
                  {variant.lastSoldAt ? formatDate(variant.lastSoldAt) : "Never"}
                </TableCell>
                <TableCell align="right" className="max-sm:hidden">
                  {variant.productId && (
                    <TextLink to={productPath(variant.productId, variant.id)}>
                      Details
                      <span className="sr-only"> of {variant.productName}</span>
                      <ArrowRight aria-hidden />
                    </TextLink>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </SectionCard>
  );
}
