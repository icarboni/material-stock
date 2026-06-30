import { flexRender } from "@tanstack/react-table";
import { Check, ChevronUp, Square } from "lucide-react";
import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";
import useCalendarsByOrderTable from "./hooks";

interface CalendarTableProps {
  data: OrderWithCalendars[];
}

export default function CalendarsByOrderTable({ data }: CalendarTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-500 text-lg">No calendars found</p>
        <p className="text-gray-400">Add your first advent calendar to get started</p>
      </div>
    );
  }

    const tableInstance = useCalendarsByOrderTable(data);

    return (
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table className="table-ui">
          <thead role="columnheader">
            {tableInstance.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={() => header.column.toggleSorting()}
                  >
                    {header.isPlaceholder ? null : (
                      <div className="flex items-center gap-2">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {tableInstance.getState().sorting?.[0]?.id ===
                          header.id && (
                          <ChevronUp
                            size={15}
                            style={{
                              transform: `rotate(${
                                tableInstance.getState().sorting?.[0]?.desc
                                  ? 0
                                  : 180
                              }deg)`,
                              transition: ".2s transform",
                            }}
                          />
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {tableInstance.getRowModel().rows.map((row) => (
              <>
                <tr key={row.id} >
                  {row.getVisibleCells().map((cell) => {
                    return (
                      <td key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    );
                  })}
                </tr>
                  
                      {row.original.calendars.map((calendar) => {
                        return (
                          <tr
                            key={calendar.id}
                            style={{ backgroundColor: "#fce7f3" }}
                          >
                            <td>{ calendar.isPrepared ? <Check /> : <Square /> }</td>
                            <td>{calendar.calendarName}</td>
                            <td>{calendar.device}</td>
                            <td>{calendar.lockType}</td>
                            <td>
                              {calendar.productCount == "TWENTY_FOUR" ? 24 : 12}
                            </td>
                            <td></td>
                          </tr>
                        );
                      })}
              </>
            ))}
          </tbody>
        </table>
      </div>
    );
}
