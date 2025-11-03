import { Plus } from "lucide-react";
import { Suspense } from "react";
import { Await, Link, Outlet, redirect, useActionData } from "react-router";
import { toast } from "react-toastify";
import type { Route } from "~/../.react-router/types/app/routes/calendars/+types/route";
import { container } from "~/.server/inversify.config";
import { CalendarExpenseService } from "~/.server/material-stock/application/calendar-expense/calendar-expense-service";
import CalendarExpensesManagement from "~/_shared/calendars/components/CalendarExpenseManagement";
import { Button } from "~/components/ui/button";

export async function loader() {
  const app = container.get<CalendarExpenseService>(CalendarExpenseService);
  const calendarExpenses = await app.getAll();

  return calendarExpenses;
}

export default function CalendarExpenses({ loaderData }: Route.ComponentProps) {
  const actionData = useActionData();
    if (actionData) toast("Material has been created.");

  return (
    <>
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading calendars</div>}
      >
        {(resolvedData) => (
          <div className="p-5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">
                Advent Calendar Expenses
              </h1>
            </div>
            <Link to="/calendar-expenses/create">
              <Button icon={<Plus size="15" />}>Add expense</Button>
            </Link>
            <CalendarExpensesManagement calendarExpenses={resolvedData} />
          </div>
        )}
      </Await>
    </Suspense>
    <Outlet />
    </>
  );
}
