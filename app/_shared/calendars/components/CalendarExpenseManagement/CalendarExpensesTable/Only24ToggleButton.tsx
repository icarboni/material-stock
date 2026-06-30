import { useFetcher } from "react-router";
import { Calendar, Square } from "lucide-react";
import type { CalendarExpense } from "~/.server/material-stock/domain/calendar-expense/calendar-expense";

interface Only24ToggleButtonProps {
  expense: CalendarExpense;
  onToggle?: (expenseId: string, newValue: boolean) => void;
}

export default function Only24ToggleButton({
  expense,
  onToggle,
}: Only24ToggleButtonProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";

  const handleToggle = () => {
    const newValue = !expense.only24;

    // Call parent callback if provided
    onToggle?.(expense.id, newValue);

    // Submit to server
    fetcher.submit(
      {
        intent: "updateOnly24",
        expenseId: expense.id,
        only24: expense.only24.toString(),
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
          expense.only24
            ? "bg-orange-50 border-orange-200 hover:bg-orange-100"
            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
        }
        ${isSubmitting ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      title={`${expense.only24 ? "Not only 24-day calendars" : "Only for 24-day calendars"}`}
    >
      {expense.only24 ? (
        <Calendar color="orange" size={16} />
      ) : (
        <Square color="gray" size={16} />
      )}
    </button>
  );
}
