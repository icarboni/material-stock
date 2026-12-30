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
import { ForecastBadge } from "~/components/forecast-status";
import { EmptyState, Notice, Page } from "~/components/page";
import { buttonVariants } from "~/components/ui/button";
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
        <Link to={stockPath(row.original.id)} preventScrollReset className="text-link">
          {row.original.name}
          <span className="sr-only">, update stock</span>
        </Link>
        <span className="block text-xs text-muted-foreground">
          {row.original.categoryName}
        </span>
      </>
    ),
  },
  {
    accessorKey: "price",
    header: "Unit price",
    cell: ({ row }) => formatMoney(row.original.price),
    meta: { className: "numeric hidden lg:table-cell" },
  },
  {
    accessorKey: "stockValue",
    header: "Stock value",
    cell: ({ row }) => formatMoney(row.original.stockValue),
    meta: { className: "numeric hidden lg:table-cell" },
  },
  {
    accessorKey: "reorderPoint",
    header: "Reorder at",
    cell: ({ row }) => formatNumber(row.original.reorderPoint),
    meta: { className: "numeric hidden sm:table-cell" },
  },
  {
    accessorKey: "stock",
    header: "In stock",
    cell: ({ row }) => formatNumber(row.original.stock),
    meta: { className: "numeric" },
  },
  {
    id: "daysLeft",
    header: "Lasts",
    accessorFn: ({ daysLeft }) => daysLeft ?? Infinity,
    cell: ({ row: { original: { daysLeft, runsOutOn } } }) =>
      daysLeft === null || !runsOutOn ? (
        <span className="text-muted-foreground">Not in use</span>
      ) : (
        <>
          {formatDaysLeft(daysLeft)}
          <span className="block text-xs text-muted-foreground">
            until {formatShortDate(runsOutOn)}
          </span>
        </>
      ),
    meta: { className: "numeric whitespace-nowrap hidden sm:table-cell" },
  },
  {
    id: "status",
    header: "Status",
    accessorFn: ({ status }) => URGENCY[status],
    cell: ({ row: { original: { status, reorderBy } } }) => (
      <>
        <ForecastBadge status={status} />
        {status === "order-soon" && reorderBy && (
          <span className="mt-1 block text-xs text-muted-foreground">
            by {formatShortDate(reorderBy)}
          </span>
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
          <Link to="/materials/create" className={buttonVariants()}>
            <Plus aria-hidden /> Add material
          </Link>
        }
      >
        {createdName && (
          <Notice tone="success">{createdName} was added.</Notice>
        )}
        {updatedName && (
          <Notice tone="success">{updatedName} was updated.</Notice>
        )}
        {materials.length === 0 ? (
          <div className="panel">
            <EmptyState title="No materials yet">
              Add your first material to start tracking stock and costs.
            </EmptyState>
          </div>
        ) : (
          <>
            <DataTable caption="Raw materials" columns={COLUMNS} data={materials} />
            <p className="text-xs text-muted-foreground">
              How long a material lasts assumes that sales of the last 60 days
              continue and that every sale is made to order. The order date
              also needs the supplier's delivery time.
            </p>
          </>
        )}
      </Page>
      <Outlet />
    </>
  );
}
