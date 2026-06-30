import { Plus } from "lucide-react";
import { Suspense } from "react";
import { Await, Link, Outlet, redirect, useActionData } from "react-router";
import { toast } from "react-toastify";
import type { Route } from "./+types/route";
import { container } from "~/.server/inversify.config";
import { CalendarExpenseService } from "~/.server/material-stock/application/calendar-expense/calendar-expense-service";
import CalendarExpensesManagement from "~/_shared/calendars/components/CalendarExpenseManagement";
import { Button } from "~/components/ui/button";

export async function loader() {
  const app = container.get<CalendarExpenseService>(CalendarExpenseService);
  const calendarExpenses = await app.getAll();

  return calendarExpenses;
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent") as string;

  try {
    const calendarExpenseService = container.get<CalendarExpenseService>(
      CalendarExpenseService
    );

    if (intent === "updateIsPackaging") {
      const expenseId = formData.get("expenseId") as string;
      const isPackaging = formData.get("isPackaging") === "true";

      const updatedExpense = await calendarExpenseService.updatePartial(
        expenseId,
        {
          isPackaging: !isPackaging,
        }
      );

      if (updatedExpense) {
        return { success: true, expense: updatedExpense };
      } else {
        return { success: false, error: "Failed to update expense" };
      }
    } else if (intent === "updateOnly24") {
      const expenseId = formData.get("expenseId") as string;
      const only24 = formData.get("only24") === "true";

      const updatedExpense = await calendarExpenseService.updatePartial(
        expenseId,
        {
          only24: !only24,
        }
      );

      if (updatedExpense) {
        return { success: true, expense: updatedExpense };
      } else {
        return { success: false, error: "Failed to update expense" };
      }
    } else if (intent === "updatePaid") {
      const expenseId = formData.get("expenseId") as string;
      const paid = formData.get("paid") === "true";

      const updatedExpense = await calendarExpenseService.updatePartial(
        expenseId,
        {
          paid: !paid,
        }
      );

      if (updatedExpense) {
        return { success: true, expense: updatedExpense };
      } else {
        return { success: false, error: "Failed to update expense" };
      }
    }

    return { success: false, error: "Unknown intent" };
  } catch (error) {
    console.error("Error in calendar expense action:", error);
    return { success: false, error: "Failed to process request" };
  }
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
