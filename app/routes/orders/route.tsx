import { Suspense } from "react";
import { Await, redirect } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/orders/+types/route";
import { container } from "~/.server/inversify.config";
import { OrderSearcher } from "~/.server/material-stock/application/order/order-searcher";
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

export default function Orders({ loaderData }: Route.ComponentProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading products</div>}
      >
        {(resolvedData) => (
          <div className="mt-8 p-5">
            <OrdersTable data={resolvedData} />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
