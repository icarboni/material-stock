import type { ColumnDef } from "@tanstack/react-table";
import { Download, RefreshCw, Search } from "lucide-react";
import { Form, Link, useNavigation, useSubmit } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  OrderSearcher,
  parseOrderStatus,
  type OrderStatusFilter,
} from "~/.server/material-stock/application/order/order-searcher";
import { OrderSyncer } from "~/.server/material-stock/application/order/order-syncer";
import type { Order, OrderItem } from "~/.server/material-stock/domain/order/order";
import { DataTable } from "~/components/data-table";
import { EmptyState, Notice, Page } from "~/components/page";
import { Button, buttonVariants } from "~/components/ui/button";
import { formatDate, formatMoney, pluralize } from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [pageTitle("Orders")];
}

export async function loader({ request }: Route.LoaderArgs) {
  const connection = await authenticate(request);
  const params = new URL(request.url).searchParams;
  const text = params.get("q")?.trim() ?? "";
  const status = parseOrderStatus(params.get("status"));
  return {
    orders: await container.get(OrderSearcher).search({ text, status }),
    text,
    status,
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
      <>
        <span className="font-medium tabular-nums">{row.original.orderNumber}</span>
        {row.original.cancelledAt && (
          <span className="badge badge-neutral ml-2">Cancelled</span>
        )}
      </>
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
    id: "products",
    header: "Products",
    enableSorting: false,
    cell: ({ row }) => <Items items={row.original.items} />,
    meta: { className: "hidden md:table-cell" },
  },
  {
    id: "destination",
    header: "Ships to",
    accessorFn: ({ shippingAddress }) =>
      [shippingAddress?.city, shippingAddress?.country]
        .filter(Boolean)
        .join(", ") || "No shipping",
    meta: { className: "hidden lg:table-cell" },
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

function Items({ items }: { items: OrderItem[] }) {
  const sold = items.filter(({ quantity }) => quantity > 0);
  if (sold.length === 0) return <span className="text-muted-foreground">Not recorded</span>;
  return (
    <ul>
      {sold.map(({ id, quantity, productName, variantName }) => (
        <li key={id}>
          {quantity} × {productName}{" "}
          <span className="text-muted-foreground">{variantName}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Orders({
  loaderData: { orders, text, status, canSync },
  actionData,
}: Route.ComponentProps) {
  const isSyncing = useNavigation().formMethod === "POST";

  return (
    <Page
      title="Orders"
      description="Customer orders from your Shopify store."
      actions={
        <div className="flex flex-wrap gap-3">
          <a
            href="/api/export/orders"
            download
            className={buttonVariants({ variant: "outline" })}
          >
            <Download aria-hidden /> Export all as CSV
          </a>
          {canSync && (
            <Form method="post">
              <Button disabled={isSyncing}>
                <RefreshCw aria-hidden className={isSyncing ? "animate-spin" : ""} />
                {isSyncing ? "Syncing…" : "Sync from Shopify"}
              </Button>
            </Form>
          )}
        </div>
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
      <Filters text={text} status={status} />
      {orders.length === 0 && (text || status !== "all") ? (
        <div className="panel">
          <EmptyState title="No matching orders">
            Try another number, customer or product, or{" "}
            <Link to="/orders" className="text-link">show all orders</Link>.
          </EmptyState>
        </div>
      ) : orders.length === 0 ? (
        <div className="panel">
          <EmptyState title="No orders yet">
            Orders appear here after you sync them from Shopify.
          </EmptyState>
        </div>
      ) : (
        <DataTable
          // Starts at the top again when the filter changes.
          key={`${status} ${text}`}
          caption="Orders"
          columns={COLUMNS}
          data={orders}
          rowsShown={50}
        />
      )}
    </Page>
  );
}

function Filters({ text, status }: { text: string; status: OrderStatusFilter }) {
  const submit = useSubmit();
  return (
    <Form role="search" className="flex flex-wrap gap-3" key={`${status} ${text}`}>
      <div className="relative min-w-0 flex-1 sm:max-w-sm">
        <Search
          aria-hidden
          size={16}
          className="absolute left-3 top-3 text-muted-foreground"
        />
        <input
          type="search"
          name="q"
          aria-label="Search orders"
          placeholder="Number, customer or product"
          defaultValue={text}
          className="field pl-9"
        />
      </div>
      <select
        name="status"
        aria-label="Status"
        defaultValue={status}
        onChange={(event) => submit(event.currentTarget.form)}
        className="field w-auto"
      >
        <option value="all">All orders</option>
        <option value="sold">Not cancelled</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <Button variant="outline" className="h-10">Search</Button>
    </Form>
  );
}
