import { useState } from "react";
import type { Calendar, Device, LockType, ProductCount } from "~/.server/material-stock/domain/calendar/calendar";
import CalendarForm from "./CalendarForm";
import CalendarTable from "./CalendatsTable";
import CategoryStats from "./CategoryStats";

interface CategoryCounts {
  device: Record<string, number>;
  lockType: Record<string, number>;
  combinations?: Record<string, number>;
}

interface CalendarManagementProps {
  calendars: Calendar[];
  categoryCounts?: CategoryCounts;
  productCount?: Record<string, number>;
}

export default function CalendarManagement({ calendars, categoryCounts, productCount }: CalendarManagementProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingCalendar, setEditingCalendar] = useState<Calendar | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCalendars = calendars.filter(calendar =>
    calendar.calendarName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (calendar: Calendar) => {
    setEditingCalendar(calendar);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCalendar(null);
  };

  const handleAddNew = () => {
    setEditingCalendar(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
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
          onClick={handleAddNew}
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
