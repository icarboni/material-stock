import { Suspense, useState } from "react";
import { Await, redirect, useFetcher } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/calendars/+types/route";
import { container } from "~/.server/inversify.config";
import { CalendarExpenseService } from "~/.server/material-stock/application/calendar-expense/calendar-expense-service";
import { CalendarService } from "~/.server/material-stock/application/calendar/calendar-service";
import { CalendarFetcher } from "~/.server/material-stock/application/calendar/fetch-calendars";
import { CalendarsByOrderSearcher } from "~/.server/material-stock/application/order/calendar-by-order-searcher";
import { destroySession, getSession } from "~/.server/sessions.config";
import CalendarManagement from "~/_shared/calendars/components/CalendarManagement";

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
  const calendarContainer = container.get<CalendarService>(CalendarService);
  const calendars = await calendarContainer.getAllCalendars();

  const categoryCounts = await calendarContainer.getCategoryCounts();

  const productsCount = await calendarContainer.getProductCounts();

  const calendarExpensesContainer = container.get<CalendarExpenseService>(
    CalendarExpenseService
  );

  const expenses = await calendarExpensesContainer.getAll();

  const app = container.get<CalendarsByOrderSearcher>(CalendarsByOrderSearcher);
  const calendarsByOrders = await app.search();

  return {
    calendars,
    categoryCounts,
    productsCount,
    expenses,
    calendarsByOrders,
  };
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

  const formData = await request.formData();
  const intent = formData.get("intent") as string;

  try {
    if (intent === "fetch") {
      const calendarFetcher = container.get<CalendarFetcher>(CalendarFetcher);
      await calendarFetcher.fetch(shopifySession);

      // After fetching, get the updated calendars
      const calendarSearcher = container.get<CalendarService>(CalendarService);
      const calendars = await calendarSearcher.getAllCalendars();

      return { success: true, calendars };
    } else if (intent === "updateDecoration") {
      const calendarId = formData.get("calendarId") as string;
      const decoration = formData.get("decoration") === "true";

      const calendarService = container.get<CalendarService>(CalendarService);
      const updatedCalendar = await calendarService.updateCalendar(calendarId, {
        decoration: !decoration,
      });

      if (updatedCalendar) {
        return { success: true, calendar: updatedCalendar };
      } else {
        return { success: false, error: "Failed to update calendar" };
      }
    } else if (intent === "updatePrepared") {
      const calendarId = formData.get("calendarId") as string;
      const isPrepared = formData.get("isPrepared") === "true";

      const calendarService = container.get<CalendarService>(CalendarService);
      const updatedCalendar = await calendarService.updateCalendar(calendarId, {
        isPrepared: !isPrepared,
      });

      if (updatedCalendar) {
        return { success: true, calendar: updatedCalendar };
      } else {
        return { success: false, error: "Failed to update calendar" };
      }
    }

    return { success: false, error: "Unknown intent" };
  } catch (error) {
    console.error("Error in calendar action:", error);
    return { success: false, error: "Failed to process request" };
  }
}

export default function Calendars({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [calendars, setCalendars] = useState<any>(null);

  function fetchCalendars(): void {
    setIsRefreshing(true);
    fetcher.submit({ intent: "fetch" }, { method: "POST" });
  }

  // Handle fetcher state changes
  if (fetcher.data && fetcher.state === "idle") {
    if (fetcher.data.success && calendars !== fetcher.data.calendars) {
      setCalendars(fetcher.data.calendars);
      setIsRefreshing(false);
    } else if (!fetcher.data.success && isRefreshing) {
      setIsRefreshing(false);
      // Handle error - you might want to show a toast or alert here
      alert(fetcher.data.error || "Failed to fetch calendars");
    }
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading calendars</div>}
      >
        {(resolvedData) => (
          <div className="p-5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">
                Advent Calendar Management
              </h1>
              <button
                className="btn btn-primary"
                onClick={() => fetchCalendars()}
                disabled={isRefreshing}
              >
                {isRefreshing ? "Fetching..." : "Fetch orders"}
              </button>
              <p className="text-gray-600">
                Manage your advent calendars and track inventory by categories
              </p>
            </div>
            <CalendarManagement
              calendars={resolvedData.calendars}
              categoryCounts={resolvedData.categoryCounts}
              productCount={resolvedData.productsCount}
              expenses={resolvedData.expenses}
              calendarsByOrders={resolvedData.calendarsByOrders}
            />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
