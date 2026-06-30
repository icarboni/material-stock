import { useFetcher } from "react-router";
import { Package, Square } from "lucide-react";
import type { CalendarExpense } from "~/.server/material-stock/domain/calendar-expense/calendar-expense";

interface IsPackagingToggleButtonProps {
  expense: CalendarExpense;
  onToggle?: (expenseId: string, newValue: boolean) => void;
}

export default function IsPackagingToggleButton({
  expense,
  onToggle,
}: IsPackagingToggleButtonProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";

  const handleToggle = () => {
    const newValue = !expense.isPackaging;

    // Call parent callback if provided
    onToggle?.(expense.id, newValue);

    // Submit to server
    fetcher.submit(
      {
        intent: "updateIsPackaging",
        expenseId: expense.id,
        isPackaging: expense.isPackaging.toString(),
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
          expense.isPackaging
            ? "bg-blue-50 border-blue-200 hover:bg-blue-100"
            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
        }
        ${isSubmitting ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      title={`${expense.isPackaging ? "Not packaging" : "Mark as packaging"}`}
    >
      {expense.isPackaging ? (
        <Package color="blue" size={16} />
      ) : (
        <Square color="gray" size={16} />
      )}
    </button>
  );
}
