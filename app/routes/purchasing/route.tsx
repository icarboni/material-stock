import type { ColumnDef } from "@tanstack/react-table";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  PurchasingSearcher,
  type MaterialPrices,
  type Purchase,
  type PurchasingOverview,
  type ReorderGroup,
} from "~/.server/material-stock/application/purchasing/purchasing-searcher";
import { ChartCard } from "~/components/chart-card";
import { BarList } from "~/components/charts/bar-list";
import { ColumnChart } from "~/components/charts/column-chart";
import { DataTable } from "~/components/data-table";
import { DownloadButton } from "~/components/download-button";
import { EmptyState } from "~/components/empty-state";
import { Page } from "~/components/page";
import { SectionCard } from "~/components/section-card";
import { ForecastBadge } from "~/components/stock-status";
import { Text } from "~/components/text";
import { TruncatedText } from "~/components/truncated-text";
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
          <DownloadButton href="/api/export/reorder">Export list as CSV</DownloadButton>
        )
      }
    >
      <ReorderList groups={reorder} total={reorderTotal} />
      {purchases.length === 0 ? (
        <EmptyState variant="card" title="No purchases recorded yet">
          Spending and prices appear here once there are supplier orders.
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-5">
            <Spending spend={spend} />
            <SectionCard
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
            </SectionCard>
          </div>
          <Prices prices={prices} />
          <SectionCard title="Purchase history">
            <DataTable
              caption="Purchase history"
              columns={COLUMNS}
              data={purchases}
              rowsShown={10}
            />
          </SectionCard>
        </>
      )}
    </Page>
  );
}

function ReorderList({ groups, total }: { groups: ReorderGroup[]; total: number }) {
  return (
    <SectionCard
      title={total > 0 ? `To buy now: about ${formatMoney(total)}` : "To buy now"}
      description="Enough for the delivery time and 30 days after it, if sales of the last 60 days continue"
    >
      {groups.length === 0 ? (
        <EmptyState title="Nothing to buy">
          Every material lasts long enough for now.
        </EmptyState>
      ) : (
        <Table>
          <TableCaption>Materials to buy, grouped by supplier</TableCaption>
          <TableHeader>
            <tr>
              <TableHead>Material</TableHead>
              <TableHead align="right" className="max-sm:hidden">In stock</TableHead>
              <TableHead align="right">Buy</TableHead>
              <TableHead align="right" className="max-sm:hidden">About</TableHead>
              <TableHead>When</TableHead>
            </tr>
          </TableHeader>
          {groups.map(({ supplier, lines, total: groupTotal }) => (
            <TableBody key={supplier ?? ""}>
              <TableRow variant="group">
                <TableHead scope="rowgroup" colSpan={5}>
                  <span className="flex justify-between gap-4">
                    {supplier ?? "No supplier yet"}
                    <span>{formatMoney(groupTotal)}</span>
                  </span>
                </TableHead>
              </TableRow>
              {lines.map((line) => (
                <TableRow key={line.materialId}>
                  <TableHead scope="row">
                    <TruncatedText variant="cell" link={{ to: stockPath(line.materialId) }}>
                      {line.name}
                    </TruncatedText>
                  </TableHead>
                  <TableCell align="right" className="max-sm:hidden">
                    {formatNumber(line.stock)}
                  </TableCell>
                  <TableCell align="right">
                    <Text variant="strong">{formatNumber(line.suggestedPurchase)}</Text>
                  </TableCell>
                  <TableCell align="right" className="max-sm:hidden">
                    {formatMoney(line.purchaseCost)}
                  </TableCell>
                  <TableCell>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <ForecastBadge status={line.status} />
                      {line.reorderBy && line.status !== "order-now" && (
                        <Text variant="detail">by {formatShortDate(line.reorderBy)}</Text>
                      )}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          ))}
        </Table>
      )}
    </SectionCard>
  );
}

function Spending({ spend }: { spend: PurchasingOverview["spend"] }) {
  const { total, byMonth } = spend;
  return (
    <ChartCard
      title="Spend on materials"
      description={`${formatMoney(total)} in the last 12 months`}
      className="lg:col-span-3"
    >
      <ColumnChart
        label="Spend on materials per month"
        columns={byMonth.map(({ month, total: value }) => ({
          tick: formatMonth(month),
          label: formatMonth(month),
          value,
          detail: formatMoney(value),
        }))}
        formatTick={formatWholeMoney}
      />
    </ChartCard>
  );
}

function Prices({ prices }: { prices: MaterialPrices[] }) {
  return (
    <SectionCard
      title="Price changes"
      description="The first price you paid compared with the latest"
    >
      <Table>
        <TableCaption>Material price changes</TableCaption>
        <TableHeader>
          <tr>
            <TableHead>Material</TableHead>
            <TableHead align="right">First</TableHead>
            <TableHead align="right">Latest</TableHead>
            <TableHead align="right">Change</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {prices.map(({ materialId, name, history, change }) => (
            <TableRow key={materialId}>
              <TableHead scope="row">
                <TruncatedText variant="cell">{name}</TruncatedText>
              </TableHead>
              {[history[0], history[history.length - 1]].map(({ price, date }, index) => (
                <TableCell key={index} align="right">
                  {formatMoney(price)}
                  <Text variant="detail">{formatDate(date)}</Text>
                </TableCell>
              ))}
              <TableCell align="right">
                <PriceChange change={change} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  );
}

function PriceChange({ change }: { change: number | null }) {
  if (change === null) return <Text>Bought once</Text>;
  return <Text variant="strong">{change === 0 ? "Same" : formatChange(change)}</Text>;
}

const COLUMNS: ColumnDef<Purchase>[] = [
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.createdAt),
    meta: { className: "whitespace-nowrap" },
  },
  {
    accessorKey: "materialName",
    header: "Material",
    cell: ({ row }) => (
      <TruncatedText variant="cell">{row.original.materialName}</TruncatedText>
    ),
  },
  {
    accessorKey: "supplierName",
    header: "Supplier",
    meta: { className: "max-sm:hidden" },
  },
  {
    accessorKey: "quantity",
    header: "Quantity",
    cell: ({ row }) => formatNumber(row.original.quantity),
    meta: { align: "right", className: "max-sm:hidden" },
  },
  {
    accessorKey: "price",
    header: "Unit price",
    cell: ({ row }) => formatMoney(row.original.price),
    meta: { align: "right", className: "max-md:hidden" },
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ row }) => formatMoney(row.original.total),
    meta: { align: "right" },
  },
];
