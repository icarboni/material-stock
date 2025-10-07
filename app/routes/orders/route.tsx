import { Suspense, useState } from "react";
import { Await, redirect, useFetcher } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/orders/+types/route";
import { container } from "~/.server/inversify.config";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
import { OrderFetcher } from "~/.server/material-stock/application/order/fetch-orders";
import { destroySession, getSession } from "~/.server/sessions.config";
import OrdersTable from "~/_shared/orders/components/OrdersTable";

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
  const orders = app.search(shopifySession);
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
    const orderFetcher = container.get<OrderFetcher>(OrderFetcher);
    await orderFetcher.fetch(shopifySession);

    // After fetching, get the updated orders
    const orderSearcher = container.get<OrderSearcher>(OrderSearcher);
    const orders = await orderSearcher.search(shopifySession);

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
          <div className="mt-8 p-5">
            <button
              className="btn btn-primary"
              onClick={() => fetchOrders()}
              disabled={isRefreshing}
            >
              {isRefreshing ? "Fetching..." : "Fetch orders"}
            </button>
            <OrdersTable data={orders || resolvedData} />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
