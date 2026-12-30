import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link, Outlet } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  RawMaterialSearcher,
  type RawMaterialListItem,
} from "~/.server/material-stock/application/raw-material/raw-material-searcher";
import { DataTable } from "~/components/data-table";
import { EmptyState, Notice, Page } from "~/components/page";
import { buttonVariants } from "~/components/ui/button";
import { formatMoney, formatNumber } from "~/lib/format";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [{ title: "Materials · Material Stock" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  const materials = await container.get(RawMaterialSearcher).search();
  const createdId = new URL(request.url).searchParams.get("created");
  return {
    materials,
    createdName: materials.find(({ id }) => id === createdId)?.name ?? null,
  };
}

const COLUMNS: ColumnDef<RawMaterialListItem>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <>
        <span className="font-medium">{row.original.name}</span>
        <span className="block text-xs text-muted-foreground sm:hidden">
          {row.original.categoryName}
        </span>
      </>
    ),
  },
  {
    accessorKey: "categoryName",
    header: "Category",
    meta: { className: "hidden sm:table-cell" },
  },
  {
    accessorKey: "price",
    header: "Unit price",
    cell: ({ row }) => formatMoney(row.original.price),
    meta: { className: "numeric hidden md:table-cell" },
  },
  {
    accessorKey: "stockValue",
    header: "Stock value",
    cell: ({ row }) => formatMoney(row.original.stockValue),
    meta: { className: "numeric hidden md:table-cell" },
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
    accessorKey: "needsReorder",
    header: "Status",
    cell: ({ row }) =>
      row.original.needsReorder ? (
        <span className="badge badge-warning">Reorder</span>
      ) : (
        <span className="badge badge-success">In stock</span>
      ),
  },
];

export default function Materials({
  loaderData: { materials, createdName },
}: Route.ComponentProps) {
  return (
    <>
      <Page
        title="Raw materials"
        description="Everything your products are made from, with stock levels and reorder points."
        actions={
          <Link to="/materials/create" className={buttonVariants()}>
            <Plus aria-hidden /> Add material
          </Link>
        }
      >
        {createdName && (
          <Notice tone="success">{createdName} was added.</Notice>
        )}
        {materials.length === 0 ? (
          <div className="panel">
            <EmptyState title="No materials yet">
              Add your first material to start tracking stock and costs.
            </EmptyState>
          </div>
        ) : (
          <DataTable caption="Raw materials" columns={COLUMNS} data={materials} />
        )}
      </Page>
      <Outlet />
    </>
  );
}
