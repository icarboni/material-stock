import { Suspense } from "react";
import { Await, redirect } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/labels/+types/route";
import { container } from "~/.server/inversify.config";
import { destroySession, getSession } from "~/.server/sessions.config";
import OrdersSelectionTable from "~/_shared/orders/components/OrdersSelectionTable";
import MonthSelector from "~/_shared/orders/components/MonthSelector";
import { OrderLabelsSearcher } from "~/.server/material-stock/application/order/order-label-searcher";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
import { env } from "~/config";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request.headers.get("Cookie"));
  if (!session || !session.has("session")) {
    return redirect("/");
  }

  const shopifySession = session.get("session");
  if (!shopifySession) {
    return redirect("/", {
      headers: {
        "Set-Cookie": await destroySession(session),
      },
    });
  }

  // Get month parameter from URL search params
  const url = new URL(request.url);
  const monthParam = url.searchParams.get("month");
  
  // Default to current month if no month specified
  const currentDate = new Date();
  const defaultMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  const selectedMonth = monthParam || defaultMonth;

  // In demo mode there is no real Shopify connection, so use the seeded
  // database orders (filtered to the selected month) instead of the live API.
  if (env.DEMO_MODE) {
    const all = await container.get<OrderSearcher>(OrderSearcher).search();
    const orders = all.filter((order) => {
      const d = new Date(order.createdAt);
      const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return month === selectedMonth;
    });
    return { orders, selectedMonth };
  }

  const app = container.get<OrderLabelsSearcher>(OrderLabelsSearcher);
  const orders = await app.search(shopifySession, selectedMonth);
  return { orders, selectedMonth };
}

export default function Labels({ loaderData }: Route.ComponentProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading orders</div>}
      >
        {(resolvedData) => (
          <div className="mx-auto max-w-6xl">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight">
                Shipping labels
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Select orders to generate 5×3cm shipping labels as a PDF.
              </p>
            </div>
            <MonthSelector selectedMonth={resolvedData.selectedMonth} />
            <OrdersSelectionTable data={resolvedData.orders} />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
