import type { ColumnDef } from "@tanstack/react-table";
import { RefreshCw } from "lucide-react";
import { Form, useNavigation } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
import { OrderSyncer } from "~/.server/material-stock/application/order/order-syncer";
import type { Order } from "~/.server/material-stock/domain/order/order";
import { DataTable } from "~/components/data-table";
import { EmptyState, Notice, Page } from "~/components/page";
import { Button } from "~/components/ui/button";
import { formatDate, formatMoney, pluralize } from "~/lib/format";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [{ title: "Orders · Material Stock" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const connection = await authenticate(request);
  return {
    orders: await container.get(OrderSearcher).search(),
    canSync: connection !== null,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const connection = await authenticate(request);
  if (!connection) return { error: "The demo does not connect to Shopify." };

  try {
    return { added: await container.get(OrderSyncer).sync(connection) };
  } catch (error) {
    console.error("Order sync failed:", error);
    return { error: "Orders could not be synced from Shopify. Try again." };
  }
}

const COLUMNS: ColumnDef<Order>[] = [
  {
    accessorKey: "orderNumber",
    header: "Order",
    cell: ({ row }) => (
      <span className="font-medium tabular-nums">{row.original.orderNumber}</span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.createdAt),
    meta: { className: "whitespace-nowrap hidden sm:table-cell" },
  },
  {
    id: "customer",
    header: "Customer",
    accessorFn: (order) => order.customer?.displayName ?? "Guest",
  },
  {
    id: "destination",
    header: "Ships to",
    accessorFn: ({ shippingAddress }) =>
      [shippingAddress?.city, shippingAddress?.country]
        .filter(Boolean)
        .join(", ") || "No shipping",
    meta: { className: "hidden md:table-cell" },
  },
  {
    accessorKey: "shippingType",
    header: "Method",
    meta: { className: "hidden lg:table-cell" },
  },
  {
    id: "tags",
    header: "Tags",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="flex flex-wrap gap-1">
        {row.original.tags.map((tag) => (
          <span key={tag} className="badge badge-neutral">
            {tag}
          </span>
        ))}
      </span>
    ),
    meta: { className: "hidden lg:table-cell" },
  },
  {
    accessorKey: "totalPrice",
    header: "Total",
    cell: ({ row }) => formatMoney(row.original.totalPrice),
    meta: { className: "numeric" },
  },
];

export default function Orders({
  loaderData: { orders, canSync },
  actionData,
}: Route.ComponentProps) {
  const isSyncing = useNavigation().formMethod === "POST";

  return (
    <Page
      title="Orders"
      description="Customer orders from your Shopify store."
      actions={
        canSync && (
          <Form method="post">
            <Button disabled={isSyncing}>
              <RefreshCw aria-hidden className={isSyncing ? "animate-spin" : ""} />
              {isSyncing ? "Syncing…" : "Sync from Shopify"}
            </Button>
          </Form>
        )
      }
    >
      {actionData?.error && (
        <Notice tone="danger">{actionData.error}</Notice>
      )}
      {actionData?.added !== undefined && (
        <Notice tone="success">
          {pluralize(actionData.added, "new order")} synced from Shopify.
        </Notice>
      )}
      {orders.length === 0 ? (
        <div className="panel">
          <EmptyState title="No orders yet">
            Orders appear here after you sync them from Shopify.
          </EmptyState>
        </div>
      ) : (
        <DataTable caption="Orders" columns={COLUMNS} data={orders} />
      )}
    </Page>
  );
}
