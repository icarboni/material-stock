import { useState } from "react";
import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";
import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";
import CalendarsByOrderTable from "./CalendarsByOrderTable";
import PrepareOrder from "./PrepareOrder";

interface CalendarByOrderManagementProps {
  orders: OrderWithCalendars[];
}

export default function CalendarByOrderManagement({ orders }: CalendarByOrderManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [ open, setOpen] = useState(false);


  const filteredCalendars = orders.filter(order =>
    order.customer.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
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
          onClick={() => setOpen(!open)}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Prepare Order
        </button>
      </div>

      {open && (
        <PrepareOrder orders={orders} setOpen={setOpen} />
      )}

      {/* Calendar Table */}
      <CalendarsByOrderTable data={filteredCalendars} />
    </div>
  );
}
