import { ArrowLeft, Package, ShoppingBag, Trophy, Wallet } from "lucide-react";
import { data, Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  ProductDetailSearcher,
  type ProductDetail,
  type VariantDetail,
} from "~/.server/material-stock/application/catalog/product-detail-searcher";
import { ColumnChart } from "~/components/charts/column-chart";
import { ForecastBadge } from "~/components/forecast-status";
import { EmptyState, Page } from "~/components/page";
import { Figure, Figures, Panel } from "~/components/panel";
import { buttonVariants } from "~/components/ui/button";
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
        <Link to="/products" className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft aria-hidden /> All products
        </Link>
      }
    >
      <ProductFigures product={product} />
      <Panel title="Units sold per week" description="The last 12 weeks">
        {product.weekly.every(({ units }) => units === 0) ? (
          <EmptyState title="No sales in the last 12 weeks" />
        ) : (
          <div className="flex min-h-60 flex-1 flex-col px-panel pb-5 pt-4">
            <ColumnChart
              label="Units sold per week"
              columns={product.weekly.map(({ start, units, revenue }) => ({
                label: `Week of ${formatShortDate(start)}`,
                value: units,
                detail: `${pluralize(units, "unit")}, ${formatMoney(revenue)}`,
              }))}
              formatTick={formatNumber}
              start={formatShortDate(product.weekly[0].start)}
              end="Today"
            />
          </div>
        )}
      </Panel>
      {product.variants.map((variant) => (
        <Variant key={variant.id} variant={variant} />
      ))}
      <p className="text-xs text-muted-foreground">
        Profit and margin cover materials only, before labour, fees and
        shipping. "Can build" assumes all stock goes to that one variant. Days
        left assume that sales of the last 60 days continue.
      </p>
    </Page>
  );
}

function ProductFigures({ product }: { product: ProductDetail }) {
  const { sales, unitsChange, rank, productCount } = product;
  return (
    <Figures>
      <Figure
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
      <Figure
        icon={ShoppingBag}
        label="Sales, last 30 days"
        value={formatWholeMoney(sales.revenue)}
        detail="After discounts, without shipping"
      />
      <Figure
        icon={Wallet}
        label="Profit after materials"
        value={sales.profit === null ? "Unknown" : formatWholeMoney(sales.profit)}
        detail={
          sales.profit === null ? "Needs a bill of materials" : "Before labour, fees and shipping"
        }
      />
      <Figure
        icon={Trophy}
        label="Sales rank"
        value={rank === null ? "None" : `${rank} of ${productCount}`}
        detail={rank === null ? "No sales in 30 days" : "By units, last 30 days"}
      />
    </Figures>
  );
}

function Variant({ variant }: { variant: VariantDetail }) {
  const { costing, capacity, recipe, sales } = variant;

  return (
    <Panel
      id={variant.id}
      title={variant.name}
      description={`${formatMoney(variant.price)}, ${pluralize(sales.units, "unit")} sold in 30 days`}
      actions={
        capacity && (
          <Link
            to={plannerPath([[variant.id, Math.max(1, capacity.units)]])}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Plan a batch
          </Link>
        )
      }
    >
      {!costing || !capacity ? (
        <EmptyState title="No bill of materials">
          Cost and build capacity appear once this variant has materials.
        </EmptyState>
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-4 border-b border-border px-panel py-4">
            <Detail label="Materials" value={formatMoney(costing.materialCost)} />
            <Detail
              label="Margin"
              value={
                costing.marginRate === null
                  ? formatMoney(costing.margin)
                  : `${formatMoney(costing.margin)} (${formatPercent(costing.marginRate)})`
              }
            />
            <Detail label="Can build" value={pluralize(capacity.units, "unit")} />
          </dl>
          <div className="overflow-x-auto">
            <table className="data-table">
              <caption className="sr-only">Materials in one unit of {variant.name}</caption>
              <thead>
                <tr>
                  <th scope="col">Material</th>
                  <th scope="col" className="numeric">Per unit</th>
                  <th scope="col" className="numeric hidden sm:table-cell">Cost</th>
                  <th scope="col" className="numeric hidden sm:table-cell">In stock</th>
                  <th scope="col" className="numeric">Enough for</th>
                  <th scope="col" className="hidden md:table-cell">Forecast</th>
                </tr>
              </thead>
              <tbody>
                {recipe.map((line) => (
                  <tr key={line.materialId}>
                    <th scope="row" className="font-medium">
                      {line.name}
                      {line.materialId === capacity.bottleneck.id && (
                        <span className="block text-xs font-normal text-muted-foreground">
                          Runs out first
                        </span>
                      )}
                    </th>
                    <td className="numeric">{formatNumber(line.quantityPerUnit)}</td>
                    <td className="numeric hidden sm:table-cell">{formatMoney(line.cost)}</td>
                    <td className="numeric hidden sm:table-cell">{formatNumber(line.stock)}</td>
                    <td className="numeric">{formatNumber(line.unitsPossible)}</td>
                    <td className="hidden md:table-cell">
                      <ForecastBadge status={line.status} />
                      {line.daysLeft !== null && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          {formatDaysLeft(line.daysLeft)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Panel>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
