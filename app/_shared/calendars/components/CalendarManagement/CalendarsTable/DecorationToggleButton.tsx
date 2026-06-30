import { useFetcher } from "react-router";
import { Check, Square } from "lucide-react";
import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";

interface DecorationToggleButtonProps {
  calendar: Calendar;
  onToggle?: (calendarId: string, newValue: boolean) => void;
}

export default function DecorationToggleButton({
  calendar,
  onToggle,
}: DecorationToggleButtonProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";

  const handleToggle = () => {
    const newValue = !calendar.decoration;

    // Call parent callback if provided
    onToggle?.(calendar.id, newValue);

    // Submit to server
    fetcher.submit(
      {
        intent: "updateDecoration",
        calendarId: calendar.id,
        decoration: calendar.decoration.toString(),
      },
      { method: "POST", action: "/calendars" }
    );
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isSubmitting}
      className={`
        p-2 rounded-md transition-all duration-200 border-2
        ${
          calendar.decoration
            ? "bg-purple-50 border-purple-200 hover:bg-purple-100"
            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
        }
        ${isSubmitting ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      title={`${calendar.decoration ? "Disable" : "Enable"} decoration`}
    >
      {calendar.decoration ? (
        <Check color="purple" size={16} />
      ) : (
        <Square color="gray" size={16} />
      )}
    </button>
  );
}
