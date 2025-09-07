import { Suspense } from "react";
import { Await, redirect } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/labels/+types/route";
import { container } from "~/.server/inversify.config";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
import { destroySession, getSession } from "~/.server/sessions.config";
import OrdersSelectionTable from "~/_shared/orders/components/OrdersSelectionTable";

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

export default function Labels({ loaderData }: Route.ComponentProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading orders</div>}
      >
        {(resolvedData) => (
          <div className="mt-8 p-5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">
                Generate Shipping Labels
              </h1>
              <p className="text-gray-600">
                Select orders to generate 5x3cm shipping labels in PDF format
              </p>
            </div>
            <OrdersSelectionTable data={resolvedData} />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
