import { redirect } from "react-router";
import { container } from "~/.server/inversify.config";
import Modal from "~/components/ui/modal";
import type { Route } from "./+types/route";
import { CalendarExpenseService } from "~/.server/material-stock/application/calendar-expense/calendar-expense-service";
import CalendarExpenseForm from "~/_shared/calendars/components/CalendarExpenseManagement/CalendarExpenseForm";
import { CreateCalendarExpenseDtoSchema } from "~/_shared/calendars/components/CalendarExpenseManagement/dtos/create-calendar-expense-dto";

export default function CreateCalendarExpenseModal() {
  return (
    <Modal title="Create CalendarExpense">
      <CalendarExpenseForm />
    </Modal>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const description = formData.get("description");
  const amount = parseFloat(formData.get("amount") as string);
  const returnIVA = parseFloat(formData.get("returnIVA") as string);
  const isPackaging = formData.get("isPackaging") as string;
  const only24 = formData.get("only24") as string;
  const paid = formData.get("paid") as string;

  console.log({ description, amount, returnIVA, isPackaging, only24, paid });

  try {
    const calendarExpense = CreateCalendarExpenseDtoSchema.parse({
      description,
      amount: amount,
      returnIVA: returnIVA,
      isPackaging: isPackaging === "on",
      only24: only24 === "on",
      paid: paid === "on",
    });

    const app = container.get<CalendarExpenseService>(CalendarExpenseService);
    app.create(calendarExpense);

    return redirect("/calendar-expenses");
  } catch (error) {
    console.error("Error creating calendar expense:", error);
  }
}
