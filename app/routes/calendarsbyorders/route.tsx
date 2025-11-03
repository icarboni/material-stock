import { Suspense } from "react";
import { Await, redirect } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/calendars/+types/route";
import { container } from "~/.server/inversify.config";
import { CalendarsByOrderSearcher } from "~/.server/material-stock/application/order/calendar-by-order-searcher";
import { destroySession, getSession } from "~/.server/sessions.config";
import CalendarByOrderManagement from "~/_shared/calendars/components/CalendarByOrderManagement";
import Dashboard from "~/_shared/calendars/components/CalendarByOrderManagement/Dashboard";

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
  const app = container.get<CalendarsByOrderSearcher>(CalendarsByOrderSearcher);
  const calendarsByOrders = await app.search();
  return calendarsByOrders;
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
}

export default function CalendarsByOrders({ loaderData }: Route.ComponentProps) {
  
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading calendars</div>}
      >
        {(resolvedData) => (
          <>
            <div className="p-5">
              <div className="mb-6">
                <h1 className="text-2xl font-bold mb-2">
                  Advent Calendar Management
                </h1>
                <p className="text-gray-600">
                  Manage your advent calendars and track inventory by categories
                </p>
              </div>
              <Dashboard calendarsByOrder={resolvedData} />
              <CalendarByOrderManagement orders={resolvedData} />
            </div>
          </>
        )}
      </Await>
    </Suspense>
  );
}
