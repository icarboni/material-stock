import type { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { Form, useSubmit } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
import type { Order } from "~/.server/material-stock/domain/order/order";
import {
  parseMonth,
  recentMonths,
} from "~/.server/material-stock/domain/order/order-calendar";
import { DataTable } from "~/components/data-table";
import { EmptyState, Notice, Page } from "~/components/page";
import { Button } from "~/components/ui/button";
import { formatDate, formatMonth, pluralize } from "~/lib/format";
import { addressLines, downloadLabels } from "~/lib/shipping-label";
import { pageTitle } from "~/lib/page-title";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [pageTitle("Labels")];
}

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  const now = new Date();
  const month = parseMonth(new URL(request.url).searchParams.get("month"), now);
  const months = recentMonths(now, 12);

  return {
    month,
    months: months.includes(month) ? months : [month, ...months],
    orders: await container.get(OrderSearcher).searchShippable(month),
  };
}

export default function Labels({
  loaderData: { month, months, orders },
}: Route.ComponentProps) {
  const submit = useSubmit();

  return (
    <Page
      title="Shipping labels"
      description="Select orders and download a print-ready PDF with one 5 × 3 cm label per page."
      actions={
        <Form onChange={(event) => submit(event.currentTarget, { replace: true })}>
          <label htmlFor="month" className="sr-only">
            Month
          </label>
          <select id="month" name="month" defaultValue={month} className="field min-w-44">
            {months.map((value) => (
              <option key={value} value={value}>
                {formatMonth(value)}
              </option>
            ))}
          </select>
        </Form>
      }
    >
      {orders.length === 0 ? (
        <div className="panel">
          <EmptyState title={`Nothing to ship in ${formatMonth(month)}`}>
            Choose another month to find orders with a shipping address.
          </EmptyState>
        </div>
      ) : (
        // The key clears the selection when the month changes.
        <LabelSelection key={month} orders={orders} />
      )}
    </Page>
  );
}

function LabelSelection({ orders }: { orders: Order[] }) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [status, setStatus] = useState<"idle" | "working" | "failed">("idle");
  const allSelected = selected.size === orders.length;

  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        id: "select",
        header: () => <span className="sr-only">Select</span>,
        enableSorting: false,
        cell: ({ row: { original: order } }) => (
          <input
            type="checkbox"
            aria-label={`Select order ${order.orderNumber}`}
            checked={selected.has(order.id)}
            onChange={() =>
              setSelected((current) => {
                const next = new Set(current);
                if (!next.delete(order.id)) next.add(order.id);
                return next;
              })
            }
            className="block size-5 accent-primary"
          />
        ),
        meta: { className: "w-px" },
      },
      {
        accessorKey: "orderNumber",
        header: "Order",
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {row.original.orderNumber}
          </span>
        ),
      },
      {
        id: "address",
        header: "Label",
        enableSorting: false,
        cell: ({ row }) => {
          const [name, ...address] = addressLines(row.original);
          return (
            <>
              <span className="block font-medium">{name}</span>
              <span className="text-muted-foreground">{address.join(", ")}</span>
            </>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => formatDate(row.original.createdAt),
        meta: { className: "whitespace-nowrap hidden md:table-cell" },
      },
    ],
    [selected]
  );

  async function download() {
    setStatus("working");
    try {
      await downloadLabels(orders.filter(({ id }) => selected.has(id)));
      setStatus("idle");
    } catch (error) {
      console.error("Creating labels failed:", error);
      setStatus("failed");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() =>
              setSelected(allSelected ? new Set() : new Set(orders.map(({ id }) => id)))
            }
          >
            {allSelected ? "Clear selection" : "Select all"}
          </Button>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {selected.size} of {orders.length} selected
          </p>
        </div>
        <Button
          onClick={download}
          disabled={selected.size === 0 || status === "working"}
        >
          <Download aria-hidden />
          {status === "working"
            ? "Creating PDF…"
            : selected.size > 0
              ? `Download ${pluralize(selected.size, "label")}`
              : "Download labels"}
        </Button>
      </div>
      {status === "failed" && (
        <Notice tone="danger">The PDF could not be created. Try again.</Notice>
      )}
      <DataTable caption="Orders to label" columns={columns} data={orders} />
    </div>
  );
}
