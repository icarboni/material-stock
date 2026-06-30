import { Suspense, useState } from "react";
import { Await, redirect, useFetcher } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/orders/+types/route";
import { container } from "~/.server/inversify.config";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
import { OrderFetcher } from "~/.server/material-stock/application/order/fetch-orders";
import { destroySession, getSession } from "~/.server/sessions.config";
import OrdersTable from "~/_shared/orders/components/OrdersTable";
import { RefreshCw } from "lucide-react";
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
  const app = container.get<OrderSearcher>(OrderSearcher);
  const orders = app.search();
  return orders;
}

export async function action({ request }: Route.ActionArgs) {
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

  try {
    // In demo mode there is no Shopify connection to pull from, so just
    // re-read the seeded orders instead of calling the live API.
    if (!env.DEMO_MODE) {
      const orderFetcher = container.get<OrderFetcher>(OrderFetcher);
      await orderFetcher.fetch(shopifySession);
    }

    // After fetching, get the updated orders
    const orderSearcher = container.get<OrderSearcher>(OrderSearcher);
    const orders = await orderSearcher.search();

    return { success: true, orders };
  } catch (error) {
    console.error("Error fetching orders:", error);
    return { success: false, error: "Failed to fetch orders" };
  }
}

export default function Orders({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orders, setOrders] = useState<any>(null);

  function fetchOrders(): void {
    setIsRefreshing(true);
    fetcher.submit({}, { method: "POST" });
  }

  // Handle fetcher state changes
  if (fetcher.data && fetcher.state === "idle") {
    if (fetcher.data.success && orders !== fetcher.data.orders) {
      setOrders(fetcher.data.orders);
      setIsRefreshing(false);
    } else if (!fetcher.data.success && isRefreshing) {
      setIsRefreshing(false);
      // Handle error - you might want to show a toast or alert here
      alert(fetcher.data.error || "Failed to fetch orders");
    }
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading products</div>}
      >
        {(resolvedData) => (
          <div className="mx-auto max-w-6xl space-y-6">
            <header className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Customer orders synced from your Shopify store.
                </p>
              </div>
              <button
                className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => fetchOrders()}
                disabled={isRefreshing}
              >
                <RefreshCw
                  size={15}
                  className={isRefreshing ? "animate-spin" : ""}
                />
                {isRefreshing ? "Fetching..." : "Fetch orders"}
              </button>
            </header>
            <OrdersTable data={orders || resolvedData} />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
