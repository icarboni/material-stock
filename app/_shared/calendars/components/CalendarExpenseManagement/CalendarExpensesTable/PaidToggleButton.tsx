import { useFetcher } from "react-router";
import { DollarSign, Square } from "lucide-react";
import type { CalendarExpense } from "~/.server/material-stock/domain/calendar-expense/calendar-expense";

interface PaidToggleButtonProps {
  expense: CalendarExpense;
  onToggle?: (expenseId: string, newValue: boolean) => void;
}

export default function PaidToggleButton({
  expense,
  onToggle,
}: PaidToggleButtonProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";

  const handleToggle = () => {
    const newValue = !expense.paid;

    // Call parent callback if provided
    onToggle?.(expense.id, newValue);

    // Submit to server
    fetcher.submit(
      {
        intent: "updatePaid",
        expenseId: expense.id,
        paid: expense.paid.toString(),
      },
      { method: "POST", action: "/calendar-expenses" }
    );
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isSubmitting}
      className={`
        p-2 rounded-md transition-all duration-200 border-2
        ${
          expense.paid
            ? "bg-green-50 border-green-200 hover:bg-green-100"
            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
        }
        ${isSubmitting ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      title={`${expense.paid ? "Mark as unpaid" : "Mark as paid"}`}
    >
      {expense.paid ? (
        <DollarSign color="green" size={16} />
      ) : (
        <Square color="gray" size={16} />
      )}
    </button>
  );
}
