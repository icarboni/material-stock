import { Suspense } from "react";
import { Await, redirect } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/calendars/+types/route";
import { container } from "~/.server/inversify.config";
import { CalendarService } from "~/.server/material-stock/application/calendar/calendar-service";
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

  const calendarService = container.get<CalendarService>(CalendarService);
  const calendars = await calendarService.getAllCalendars();
  const categoryCounts = await calendarService.getCategoryCounts();
  
  return { calendars, categoryCounts };
}

export default function Calendars({ loaderData }: Route.ComponentProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading calendars</div>}
      >
        {(resolvedData) => (
          <div className="mt-8 p-5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">
                Advent Calendar Management
              </h1>
              <p className="text-gray-600">
                Manage your advent calendars and track inventory by categories
              </p>
            </div>
            <CalendarManagement 
              calendars={resolvedData.calendars} 
              categoryCounts={resolvedData.categoryCounts}
            />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
