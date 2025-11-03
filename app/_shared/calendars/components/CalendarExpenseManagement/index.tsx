import { useState } from "react";
import type { CalendarExpense } from "~/.server/material-stock/domain/calendar-expense/calendar-expense";
import CalendarExpensesTable from "./CalendarExpensesTable";
import Dashboard from "./Dashboard";


interface CalendarExpensesManagementProps {
  calendarExpenses: CalendarExpense[];
}

export default function CalendarExpensesManagement({
  calendarExpenses,
}: CalendarExpensesManagementProps) {

  return (
    <div className="space-y-6">
      {/* Category Statistics */}
      <Dashboard expenses={calendarExpenses} />

      {/* Search and Add Button */}
      <div className="flex justify-between items-center">
{/*         <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by calendar name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div> */}
      </div>

      {/* CalendarExpenses Table */}
      <CalendarExpensesTable data={calendarExpenses} />
    </div>
  );
}
