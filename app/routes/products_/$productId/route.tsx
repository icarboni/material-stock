import { ArrowLeft, Package, ShoppingBag, Trophy, Wallet } from "lucide-react";
import { data, Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  ProductDetailSearcher,
  type ProductDetail,
  type VariantDetail,
} from "~/.server/material-stock/application/catalog/product-detail-searcher";
import { ChartCard } from "~/components/chart-card";
import { ColumnChart } from "~/components/charts/column-chart";
import { EmptyState } from "~/components/empty-state";
import { Fact, FactList } from "~/components/fact-list";
import { MetricCard, MetricGrid } from "~/components/metric-card";
import { Page } from "~/components/page";
import { SectionCard } from "~/components/section-card";
import { ForecastBadge } from "~/components/stock-status";
import { Note, Text } from "~/components/text";
import { TruncatedText } from "~/components/truncated-text";
import { Button } from "~/components/ui/button";
import { Separator } from "~/components/ui/separator";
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
  formatDaysLeft,
  formatMoney,
  formatNumber,
  formatPercent,
  formatShortDate,
  formatWholeMoney,
  pluralize,
} from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import { plannerPath } from "~/lib/paths";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta({ loaderData }: Route.MetaArgs) {
  return [pageTitle(loaderData?.name ?? "Product")];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await authenticate(request);
  const product = await container
    .get(ProductDetailSearcher)
    .search(params.productId, new Date());
  if (!product) throw data(null, { status: 404 });
  return product;
}

export default function Product({ loaderData: product }: Route.ComponentProps) {
  return (
    <Page
      title={product.name}
      description={
        product.lastSoldAt
          ? `Last sold on ${formatDate(product.lastSoldAt)}.`
          : "Not sold yet."
      }
      actions={
        <Button asChild variant="outline">
          <Link to="/products">
            <ArrowLeft aria-hidden /> All products
          </Link>
        </Button>
      }
    >
      <ProductFigures product={product} />
      <ChartCard
        title="Units sold per week"
        description="The last 12 weeks"
        empty={
          product.weekly.every(({ units }) => units === 0) && {
            title: "No sales in the last 12 weeks",
          }
        }
      >
        <ColumnChart
          label="Units sold per week"
          columns={product.weekly.map(({ start, units, revenue }) => ({
            tick: formatShortDate(start),
            label: `Week of ${formatShortDate(start)}`,
            value: units,
            detail: `${pluralize(units, "unit")}, ${formatMoney(revenue)}`,
          }))}
          formatTick={formatNumber}
        />
      </ChartCard>
      {product.variants.map((variant) => (
        <Variant key={variant.id} variant={variant} />
      ))}
      <Note>
        Profit and margin cover materials only, before labour, fees and
        shipping. "Can build" assumes all stock goes to that one variant. Days
        left assume that sales of the last 60 days continue.
      </Note>
    </Page>
  );
}

function ProductFigures({ product }: { product: ProductDetail }) {
  const { sales, unitsChange, rank, productCount } = product;
  return (
    <MetricGrid>
      <MetricCard
        icon={Package}
        label="Units, last 30 days"
        value={formatNumber(sales.units)}
        change={unitsChange}
        detail={
          unitsChange === null
            ? "None sold in the 30 days before"
            : "Compared with the 30 days before"
        }
      />
      <MetricCard
        icon={ShoppingBag}
        label="Sales, last 30 days"
        value={formatWholeMoney(sales.revenue)}
        detail="After discounts, without shipping"
      />
      <MetricCard
        icon={Wallet}
        label="Profit after materials"
        value={sales.profit === null ? "Unknown" : formatWholeMoney(sales.profit)}
        detail={
          sales.profit === null ? "Needs a bill of materials" : "Before labour, fees and shipping"
        }
      />
      <MetricCard
        icon={Trophy}
        label="Sales rank"
        value={rank === null ? "None" : `${rank} of ${productCount}`}
        detail={rank === null ? "No sales in 30 days" : "By units, last 30 days"}
      />
    </MetricGrid>
  );
}

function Variant({ variant }: { variant: VariantDetail }) {
  const { costing, capacity, recipe, sales } = variant;

  return (
    <SectionCard
      id={variant.id}
      title={variant.name}
      description={`${formatMoney(variant.price)}, ${pluralize(sales.units, "unit")} sold in 30 days`}
      actions={
        capacity && (
          <Button asChild variant="outline" size="sm">
            <Link to={plannerPath([[variant.id, Math.max(1, capacity.units)]])}>
              Plan a batch
            </Link>
          </Button>
        )
      }
    >
      {!costing || !capacity ? (
        <EmptyState title="No bill of materials">
          Cost and build capacity appear once this variant has materials.
        </EmptyState>
      ) : (
        <>
          <FactList className="grid-cols-3">
            <Fact label="Materials" value={formatMoney(costing.materialCost)} />
            <Fact
              label="Margin"
              value={
                costing.marginRate === null
                  ? formatMoney(costing.margin)
                  : `${formatMoney(costing.margin)} (${formatPercent(costing.marginRate)})`
              }
            />
            <Fact label="Can build" value={pluralize(capacity.units, "unit")} />
          </FactList>
          <Separator />
          <Table>
            <TableCaption>Materials in one unit of {variant.name}</TableCaption>
            <TableHeader>
              <tr>
                <TableHead>Material</TableHead>
                <TableHead align="right">Per unit</TableHead>
                <TableHead align="right" className="max-sm:hidden">Cost</TableHead>
                <TableHead align="right" className="max-sm:hidden">In stock</TableHead>
                <TableHead align="right">Enough for</TableHead>
                <TableHead className="max-md:hidden">Forecast</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {recipe.map((line) => (
                <TableRow key={line.materialId}>
                  <TableHead scope="row">
                    <TruncatedText variant="cell">{line.name}</TruncatedText>
                    {line.materialId === capacity.bottleneck.id && (
                      <Text variant="detail">Runs out first</Text>
                    )}
                  </TableHead>
                  <TableCell align="right">{formatNumber(line.quantityPerUnit)}</TableCell>
                  <TableCell align="right" className="max-sm:hidden">
                    {formatMoney(line.cost)}
                  </TableCell>
                  <TableCell align="right" className="max-sm:hidden">
                    {formatNumber(line.stock)}
                  </TableCell>
                  <TableCell align="right">{formatNumber(line.unitsPossible)}</TableCell>
                  <TableCell className="max-md:hidden">
                    <span className="flex items-center gap-2">
                      <ForecastBadge status={line.status} />
                      {line.daysLeft !== null && (
                        <Text variant="detail">{formatDaysLeft(line.daysLeft)}</Text>
                      )}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}
    </SectionCard>
  );
}
