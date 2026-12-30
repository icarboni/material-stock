import type { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { data, Form, useSubmit } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
import type { Order } from "~/.server/material-stock/domain/order/order";
import {
  parseMonth,
  recentMonths,
} from "~/.server/material-stock/domain/order/order-calendar";
import { DataTable } from "~/components/data-table";
import { EmptyState } from "~/components/empty-state";
import { Page } from "~/components/page";
import { Text } from "~/components/text";
import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { ButtonGroup } from "~/components/ui/button-group";
import { Card } from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
import { NativeSelect, NativeSelectOption } from "~/components/ui/native-select";
import { FEATURES } from "~/lib/features";
import { formatDate, formatMonth, pluralize } from "~/lib/format";
import { addressLines, downloadLabels } from "~/lib/shipping-label";
import { pageTitle } from "~/lib/page-title";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta({ loaderData }: Route.MetaArgs) {
  return [pageTitle(loaderData ? "Labels" : "Page not found")];
}

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  if (!FEATURES.labels) throw data(null, { status: 404 });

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
          <NativeSelect name="month" aria-label="Month" defaultValue={month} className="min-w-44">
            {months.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {formatMonth(value)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Form>
      }
    >
      {orders.length === 0 ? (
        <EmptyState variant="card" title={`Nothing to ship in ${formatMonth(month)}`}>
          Choose another month to find orders with a shipping address.
        </EmptyState>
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
          <Checkbox
            aria-label={`Select order ${order.orderNumber}`}
            checked={selected.has(order.id)}
            onCheckedChange={() =>
              setSelected((current) => {
                const next = new Set(current);
                if (!next.delete(order.id)) next.add(order.id);
                return next;
              })
            }
          />
        ),
        meta: { className: "w-px" },
      },
      {
        accessorKey: "orderNumber",
        header: "Order",
        cell: ({ row }) => (
          <Text variant="strong">{row.original.orderNumber}</Text>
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
              {name}
              <Text variant="detail">{address.join(", ")}</Text>
            </>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => formatDate(row.original.createdAt),
        meta: { className: "whitespace-nowrap max-md:hidden" },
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ButtonGroup>
          <Button
            variant="outline"
            onClick={() =>
              setSelected(allSelected ? new Set() : new Set(orders.map(({ id }) => id)))
            }
          >
            {allSelected ? "Clear selection" : "Select all"}
          </Button>
          <Text aria-live="polite">
            {selected.size} of {orders.length} selected
          </Text>
        </ButtonGroup>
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
        <Alert variant="destructive">The PDF could not be created. Try again.</Alert>
      )}
      <Card>
        <DataTable caption="Orders to label" columns={columns} data={orders} />
      </Card>
    </div>
  );
}
