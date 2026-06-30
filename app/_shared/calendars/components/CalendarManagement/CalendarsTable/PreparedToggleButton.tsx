import { useFetcher } from "react-router";
import { Check, Square } from "lucide-react";
import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";

// Type for calendar objects in PrepareOrder (from OrderWithCalendars)
type CalendarForToggle = {
  id: string;
  orderId: string;
  productCount: "TWELVE" | "TWENTY_FOUR";
  calendarName: string;
  device: "Book" | "Normal" | "Paperwhite" | "Otro";
  lockType: "Button" | "Ribbon";
  decoration: boolean;
  isPrepared: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

interface PreparedToggleButtonProps {
  calendar: Calendar | CalendarForToggle;
  onToggle?: (calendarId: string, newValue: boolean) => void;
}

export default function PreparedToggleButton({
  calendar,
  onToggle,
}: PreparedToggleButtonProps) {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";

  const handleToggle = () => {
    const newValue = !calendar.isPrepared;

    // Call parent callback if provided
    onToggle?.(calendar.id, newValue);

    // Submit to server
    fetcher.submit(
      {
        intent: "updatePrepared",
        calendarId: calendar.id,
        isPrepared: calendar.isPrepared.toString(),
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
          calendar.isPrepared
            ? "bg-green-50 border-green-200 hover:bg-green-100"
            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
        }
        ${isSubmitting ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      title={`${calendar.isPrepared ? "Mark as not prepared" : "Mark as prepared"}`}
    >
      {calendar.isPrepared ? (
        <Check color="green" size={16} />
      ) : (
        <Square color="gray" size={16} />
      )}
    </button>
  );
}
