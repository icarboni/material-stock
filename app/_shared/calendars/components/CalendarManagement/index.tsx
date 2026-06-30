import { useState } from "react";
import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";
import CalendarTable from "./CalendarsTable";
import CategoryStats from "./CategoryStats";
import Resume from "./Resume";
import type { CalendarExpense } from "@prisma/client";
import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";
import { Check, Square } from "lucide-react";
import { set } from "zod";

interface CategoryCounts {
  device: Record<string, number>;
  lockType: Record<string, number>;
  combinations?: Record<string, number>;
}

interface CalendarManagementProps {
  calendars: Calendar[];
  categoryCounts?: CategoryCounts;
  productCount?: Record<string, number>;
  expenses: CalendarExpense[];
  calendarsByOrders?: OrderWithCalendars[];
}

export default function CalendarManagement({ calendars, categoryCounts, productCount, expenses, calendarsByOrders }: CalendarManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [only12, setOnly12] = useState(false);
  const [only24, setOnly24] = useState(false);
  const [prepareCalendars, setPrepareCalendars] = useState(false )

  const handleOnly12Toggle = () => {
    setOnly12(!only12);
    if (only12) setOnly24(false);
    const filteredCalendars = calendars.filter(calendar =>
      calendar.productCount === "TWELVE");
  };

  const handleOnly24Toggle = () => {
    setOnly24(!only24);
    if (only24) setOnly12(false);
     const filteredCalendars = calendars.filter(
       (calendar) => calendar.productCount === "TWENTY_FOUR"
     );
  };

  const filteredCalendars = calendars.filter(calendar =>
    calendar.calendarName.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (only12 ? calendar.productCount === "TWELVE" : true) &&
    (only24 ? calendar.productCount === "TWENTY_FOUR" : true)
  );


  return (
    <div className="space-y-6">
      <Resume expenses={expenses} calendarsByOrders={calendarsByOrders} />
      {/* Category Statistics */}
      {categoryCounts && (
        <CategoryStats  
          categoryCounts={categoryCounts}
          productCount={productCount}
        />
      )}

      {/* Search and Add Button */}
      <div className="flex justify-between items-center">
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by calendar name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          Only 12
          <button
            onClick={handleOnly12Toggle}
            className={`
              p-2 rounded-md transition-all duration-200 border-2
              ${
                only12
                  ? "bg-purple-50 border-purple-200 hover:bg-purple-100"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
            title={`${only12 ? "Disable" : "Enable"} 12-day calendars`}
          >
            {only12 ? (
              <Check color="purple" size={16} />
            ) : (
              <Square color="gray" size={16} />
            )}
          </button>
        </div>

        <div>
          Only 24
          <button
            onClick={handleOnly24Toggle}
            className={`
              p-2 rounded-md transition-all duration-200 border-2
              ${
                only24
                  ? "bg-purple-50 border-purple-200 hover:bg-purple-100"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
            title={`${only24 ? "Disable" : "Enable"} 24-day calendars`}
          >
            {only24 ? (
              <Check color="purple" size={16} />
            ) : (
              <Square color="gray" size={16} />
            )}
          </button>
        </div>
        
      </div>

      {/* Calendar Table */}
      <CalendarTable data={filteredCalendars} />
    </div>
  );
}
