import type { ColumnDef } from "@tanstack/react-table";
import { Search } from "lucide-react";
import { Form, useSubmit } from "react-router";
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
import { DownloadButton } from "~/components/download-button";
import { EmptyState } from "~/components/empty-state";
import { Page } from "~/components/page";
import { SyncButton } from "~/components/sync-button";
import { Text } from "~/components/text";
import { TextLink } from "~/components/text-link";
import { Alert } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { ButtonGroup } from "~/components/ui/button-group";
import { Card } from "~/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/components/ui/input-group";
import { NativeSelect, NativeSelectOption } from "~/components/ui/native-select";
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
        <Text variant="strong">{row.original.orderNumber}</Text>
        {row.original.cancelledAt && (
          <Badge className="ml-2">Cancelled</Badge>
        )}
      </>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.createdAt),
    meta: { className: "whitespace-nowrap max-sm:hidden" },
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
    meta: { className: "max-md:hidden" },
  },
  {
    id: "destination",
    header: "Ships to",
    accessorFn: ({ shippingAddress }) =>
      [shippingAddress?.city, shippingAddress?.country]
        .filter(Boolean)
        .join(", ") || "No shipping",
    meta: { className: "max-lg:hidden" },
  },
  {
    accessorKey: "shippingType",
    header: "Method",
    meta: { className: "max-lg:hidden" },
  },
  {
    id: "tags",
    header: "Tags",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="flex flex-wrap gap-1">
        {row.original.tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </span>
    ),
    meta: { className: "max-lg:hidden" },
  },
  {
    accessorKey: "totalPrice",
    header: "Total",
    cell: ({ row }) => formatMoney(row.original.totalPrice),
    meta: { align: "right" },
  },
];

function Items({ items }: { items: OrderItem[] }) {
  const sold = items.filter(({ quantity }) => quantity > 0);
  if (sold.length === 0) return <Text>Not recorded</Text>;
  return (
    <ul>
      {sold.map(({ id, quantity, productName, variantName }) => (
        <li key={id}>
          {quantity} × {productName}{" "}
          <Text>{variantName}</Text>
        </li>
      ))}
    </ul>
  );
}

export default function Orders({
  loaderData: { orders, text, status, canSync },
  actionData,
}: Route.ComponentProps) {
  return (
    <Page
      title="Orders"
      description="Customer orders from your Shopify store."
      actions={
        <ButtonGroup>
          <DownloadButton href="/api/export/orders">Export all as CSV</DownloadButton>
          {canSync && <SyncButton />}
        </ButtonGroup>
      }
    >
      {actionData?.error && <Alert variant="destructive">{actionData.error}</Alert>}
      {actionData?.added !== undefined && (
        <Alert variant="success">
          {pluralize(actionData.added, "new order")} synced from Shopify.
        </Alert>
      )}
      <Filters text={text} status={status} />
      {orders.length === 0 && (text || status !== "all") ? (
        <EmptyState variant="card" title="No matching orders">
          Try another number, customer or product, or{" "}
          <TextLink to="/orders">show all orders</TextLink>.
        </EmptyState>
      ) : orders.length === 0 ? (
        <EmptyState variant="card" title="No orders yet">
          Orders appear here after you sync them from Shopify.
        </EmptyState>
      ) : (
        <Card>
          <DataTable
            // Starts at the top again when the filter changes.
            key={`${status} ${text}`}
            caption="Orders"
            columns={COLUMNS}
            data={orders}
            rowsShown={50}
          />
        </Card>
      )}
    </Page>
  );
}

function Filters({ text, status }: { text: string; status: OrderStatusFilter }) {
  const submit = useSubmit();
  return (
    <Form role="search" className="flex flex-wrap gap-3" key={`${status} ${text}`}>
      <InputGroup className="flex-1 sm:max-w-sm">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          name="q"
          aria-label="Search orders"
          placeholder="Number, customer or product"
          defaultValue={text}
        />
      </InputGroup>
      <div>
        <NativeSelect
          name="status"
          aria-label="Status"
          defaultValue={status}
          onChange={(event) => submit(event.currentTarget.form)}
        >
          <NativeSelectOption value="all">All orders</NativeSelectOption>
          <NativeSelectOption value="sold">Not cancelled</NativeSelectOption>
          <NativeSelectOption value="cancelled">Cancelled</NativeSelectOption>
        </NativeSelect>
      </div>
      <Button variant="outline">Search</Button>
    </Form>
  );
}
