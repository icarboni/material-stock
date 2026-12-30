import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link, Outlet } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { ForecastSearcher } from "~/.server/material-stock/application/purchasing/forecast-searcher";
import {
  RawMaterialSearcher,
  type RawMaterialListItem,
} from "~/.server/material-stock/application/raw-material/raw-material-searcher";
import type { MaterialForecast } from "~/.server/material-stock/domain/purchasing/material-forecast";
import { DataTable } from "~/components/data-table";
import { EmptyState } from "~/components/empty-state";
import { Page } from "~/components/page";
import { ForecastBadge } from "~/components/stock-status";
import { Note, Text } from "~/components/text";
import { TruncatedText } from "~/components/truncated-text";
import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { formatDaysLeft, formatMoney, formatNumber, formatShortDate } from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import { stockPath } from "~/lib/paths";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [pageTitle("Materials")];
}

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  const [materials, forecasts] = await Promise.all([
    container.get(RawMaterialSearcher).search(),
    container.get(ForecastSearcher).search(new Date()),
  ]);
  const details = new Map(materials.map((material) => [material.id, material]));
  const params = new URL(request.url).searchParams;
  const nameOf = (param: string) => details.get(params.get(param) ?? "")?.name ?? null;

  return {
    // In the order of the forecast: most urgent first.
    materials: forecasts.flatMap((forecast): MaterialRow[] => {
      const material = details.get(forecast.materialId);
      return material ? [{ ...material, ...forecast }] : [];
    }),
    createdName: nameOf("created"),
    updatedName: nameOf("updated"),
  };
}

type MaterialRow = RawMaterialListItem & MaterialForecast;

const URGENCY = { "order-now": 0, "order-soon": 1, ok: 2 };

const COLUMNS: ColumnDef<MaterialRow>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <>
        <TruncatedText
          variant="cell"
          link={{
            to: stockPath(row.original.id),
            preventScrollReset: true,
            "aria-label": `${row.original.name}, update stock`,
          }}
        >
          {row.original.name}
        </TruncatedText>
        <Text variant="detail">{row.original.categoryName}</Text>
      </>
    ),
  },
  {
    accessorKey: "price",
    header: "Unit price",
    cell: ({ row }) => formatMoney(row.original.price),
    meta: { align: "right", className: "max-lg:hidden" },
  },
  {
    accessorKey: "stockValue",
    header: "Stock value",
    cell: ({ row }) => formatMoney(row.original.stockValue),
    meta: { align: "right", className: "max-lg:hidden" },
  },
  {
    accessorKey: "reorderPoint",
    header: "Reorder at",
    cell: ({ row }) => formatNumber(row.original.reorderPoint),
    meta: { align: "right", className: "max-sm:hidden" },
  },
  {
    accessorKey: "stock",
    header: "In stock",
    cell: ({ row }) => formatNumber(row.original.stock),
    meta: { align: "right" },
  },
  {
    id: "daysLeft",
    header: "Lasts",
    accessorFn: ({ daysLeft }) => daysLeft ?? Infinity,
    cell: ({ row: { original: { daysLeft, runsOutOn } } }) =>
      daysLeft === null || !runsOutOn ? (
        <Text>Not in use</Text>
      ) : (
        <>
          {formatDaysLeft(daysLeft)}
          <Text variant="detail">until {formatShortDate(runsOutOn)}</Text>
        </>
      ),
    meta: { align: "right", className: "whitespace-nowrap max-sm:hidden" },
  },
  {
    id: "status",
    header: "Status",
    accessorFn: ({ status }) => URGENCY[status],
    cell: ({ row: { original: { status, reorderBy } } }) => (
      <>
        <ForecastBadge status={status} />
        {status === "order-soon" && reorderBy && (
          <Text variant="detail">by {formatShortDate(reorderBy)}</Text>
        )}
      </>
    ),
  },
];

export default function Materials({
  loaderData: { materials, createdName, updatedName },
}: Route.ComponentProps) {
  return (
    <>
      <Page
        title="Raw materials"
        description="Everything your products are made from, and how long it will last. Choose a material to update its stock."
        actions={
          <Button asChild>
            <Link to="/materials/create">
              <Plus aria-hidden /> Add material
            </Link>
          </Button>
        }
      >
        {createdName && <Alert variant="success">{createdName} was added.</Alert>}
        {updatedName && <Alert variant="success">{updatedName} was updated.</Alert>}
        {materials.length === 0 ? (
          <EmptyState variant="card" title="No materials yet">
            Add your first material to start tracking stock and costs.
          </EmptyState>
        ) : (
          <>
            <Card>
              <DataTable caption="Raw materials" columns={COLUMNS} data={materials} />
            </Card>
            <Note>
              How long a material lasts assumes that sales of the last 60 days
              continue and that every sale is made to order. The order date
              also needs the supplier's delivery time.
            </Note>
          </>
        )}
      </Page>
      <Outlet />
    </>
  );
}
