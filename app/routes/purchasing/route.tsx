import type { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  PurchasingSearcher,
  type MaterialPrices,
  type Purchase,
  type PurchasingOverview,
  type ReorderGroup,
} from "~/.server/material-stock/application/purchasing/purchasing-searcher";
import { BarList } from "~/components/charts/bar-list";
import { ColumnChart } from "~/components/charts/column-chart";
import { DataTable } from "~/components/data-table";
import { ForecastBadge } from "~/components/forecast-status";
import { EmptyState, Page } from "~/components/page";
import { Panel } from "~/components/panel";
import { buttonVariants } from "~/components/ui/button";
import {
  formatChange,
  formatDate,
  formatMoney,
  formatMonth,
  formatNumber,
  formatShortDate,
  formatWholeMoney,
  pluralize,
} from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import { stockPath } from "~/lib/paths";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [pageTitle("Purchasing")];
}

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  return container.get(PurchasingSearcher).search(new Date());
}

export default function Purchasing({
  loaderData: { reorder, reorderTotal, spend, prices, purchases },
}: Route.ComponentProps) {
  return (
    <Page
      title="Purchasing"
      description="What to buy next, grouped by who you buy it from, and what materials have cost you."
      actions={
        reorder.length > 0 && (
          <a
            href="/api/export/reorder"
            download
            className={buttonVariants({ variant: "outline" })}
          >
            <Download aria-hidden /> Export list as CSV
          </a>
        )
      }
    >
      <ReorderList groups={reorder} total={reorderTotal} />
      {purchases.length === 0 ? (
        <div className="panel">
          <EmptyState title="No purchases recorded yet">
            Spending and prices appear here once there are supplier orders.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="grid items-start gap-5 lg:grid-cols-5">
            <Spending spend={spend} />
            <Panel
              title="Spend by supplier"
              description="The last 12 months"
              className="lg:col-span-2"
            >
              <BarList
                label="Spend by supplier"
                items={spend.bySupplier.map(({ supplier, total, orderCount }) => ({
                  id: supplier,
                  name: supplier,
                  detail: pluralize(orderCount, "order"),
                  value: total,
                }))}
                formatValue={formatMoney}
              />
            </Panel>
          </div>
          <Prices prices={prices} />
          <section aria-label="Purchase history" className="space-y-3">
            <h2 className="font-semibold">Purchase history</h2>
            <DataTable
              caption="Purchase history"
              columns={COLUMNS}
              data={purchases}
              rowsShown={10}
            />
          </section>
        </>
      )}
    </Page>
  );
}

function ReorderList({ groups, total }: { groups: ReorderGroup[]; total: number }) {
  return (
    <Panel
      title={total > 0 ? `To buy now: about ${formatMoney(total)}` : "To buy now"}
      description="Enough for the delivery time and 30 days after it, if sales of the last 60 days continue"
    >
      {groups.length === 0 ? (
        <EmptyState title="Nothing to buy">
          Every material lasts long enough for now.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <caption className="sr-only">Materials to buy, grouped by supplier</caption>
            <thead>
              <tr>
                <th scope="col">Material</th>
                <th scope="col" className="numeric hidden sm:table-cell">In stock</th>
                <th scope="col" className="numeric">Buy</th>
                <th scope="col" className="numeric hidden sm:table-cell">About</th>
                <th scope="col">When</th>
              </tr>
            </thead>
            {groups.map(({ supplier, lines, total: groupTotal }) => (
              <tbody key={supplier ?? ""} className="border-b border-border last:border-b-0">
                <tr className="bg-muted/40">
                  <th scope="rowgroup" colSpan={5}>
                    <span className="flex justify-between gap-4 font-semibold">
                      {supplier ?? "No supplier yet"}
                      <span className="tabular-nums">{formatMoney(groupTotal)}</span>
                    </span>
                  </th>
                </tr>
                {lines.map((line) => (
                  <tr key={line.materialId}>
                    <th scope="row" className="font-normal">
                      <Link to={stockPath(line.materialId)} className="text-link">
                        {line.name}
                      </Link>
                    </th>
                    <td className="numeric hidden sm:table-cell">{formatNumber(line.stock)}</td>
                    <td className="numeric font-semibold">{formatNumber(line.suggestedPurchase)}</td>
                    <td className="numeric hidden sm:table-cell">{formatMoney(line.purchaseCost)}</td>
                    <td>
                      <ForecastBadge status={line.status} />
                      {line.reorderBy && line.status !== "order-now" && (
                        <span className="mt-1 block text-xs text-muted-foreground sm:ml-2 sm:mt-0 sm:inline">
                          by {formatShortDate(line.reorderBy)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </Panel>
  );
}

function Spending({ spend }: { spend: PurchasingOverview["spend"] }) {
  const { total, byMonth } = spend;
  return (
    <Panel
      title="Spend on materials"
      description={`${formatMoney(total)} in the last 12 months`}
      className="lg:col-span-3"
    >
      <div className="flex min-h-64 flex-1 flex-col px-panel pb-5 pt-4">
        <ColumnChart
          label="Spend on materials per month"
          columns={byMonth.map(({ month, total: value }) => ({
            label: formatMonth(month),
            value,
            detail: formatMoney(value),
          }))}
          formatTick={formatWholeMoney}
          start={formatMonth(byMonth[0].month)}
          end="This month"
        />
      </div>
    </Panel>
  );
}

function Prices({ prices }: { prices: MaterialPrices[] }) {
  return (
    <Panel title="Price changes" description="The first price you paid compared with the latest">
      <div className="overflow-x-auto">
        <table className="data-table">
          <caption className="sr-only">Material price changes</caption>
          <thead>
            <tr>
              <th scope="col">Material</th>
              <th scope="col" className="numeric">First</th>
              <th scope="col" className="numeric">Latest</th>
              <th scope="col" className="numeric">Change</th>
            </tr>
          </thead>
          <tbody>
            {prices.map(({ materialId, name, history, change }) => {
              const first = history[0];
              const latest = history[history.length - 1];
              return (
                <tr key={materialId}>
                  <th scope="row">{name}</th>
                  <td className="numeric">
                    {formatMoney(first.price)}
                    <span className="block text-xs text-muted-foreground">
                      {formatDate(first.date)}
                    </span>
                  </td>
                  <td className="numeric">
                    {formatMoney(latest.price)}
                    <span className="block text-xs text-muted-foreground">
                      {formatDate(latest.date)}
                    </span>
                  </td>
                  <td className="numeric font-semibold">
                    {change === null ? (
                      <span className="font-normal text-muted-foreground">Bought once</span>
                    ) : change === 0 ? (
                      "Same"
                    ) : (
                      formatChange(change)
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

const COLUMNS: ColumnDef<Purchase>[] = [
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.createdAt),
    meta: { className: "whitespace-nowrap" },
  },
  { accessorKey: "materialName", header: "Material" },
  {
    accessorKey: "supplierName",
    header: "Supplier",
    meta: { className: "hidden sm:table-cell" },
  },
  {
    accessorKey: "quantity",
    header: "Quantity",
    cell: ({ row }) => formatNumber(row.original.quantity),
    meta: { className: "numeric hidden sm:table-cell" },
  },
  {
    accessorKey: "price",
    header: "Unit price",
    cell: ({ row }) => formatMoney(row.original.price),
    meta: { className: "numeric hidden md:table-cell" },
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ row }) => formatMoney(row.original.total),
    meta: { className: "numeric" },
  },
];
