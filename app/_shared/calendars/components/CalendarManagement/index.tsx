import { useState } from "react";
import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";
import CalendarTable from "./CalendarsTable";
import CategoryStats from "./CategoryStats";
import Resume from "./Resume";
import type { CalendarExpense } from "@prisma/client";
import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";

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

  const filteredCalendars = calendars.filter(calendar =>
    calendar.calendarName.toLowerCase().includes(searchTerm.toLowerCase())
  );


  return (
    <div className="space-y-6">
      <Resume expenses={expenses} calendarsByOrders={calendarsByOrders} />
      {/* Category Statistics */}
      { categoryCounts && <CategoryStats categoryCounts={categoryCounts} productCount={productCount} /> }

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
        <button
          className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Add New Calendar
        </button>
      </div>

      {/* Calendar Table */}
      <CalendarTable 
        data={filteredCalendars} 
      />
    </div>
  );
}
