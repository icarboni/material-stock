import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";
import { flexRender } from "@tanstack/react-table";
import { ChevronUp } from "lucide-react";
import useCalendarsTable from "./hooks";

interface CalendarTableProps {
  data: Calendar[];
}

export default function CalendarTable({ data }: CalendarTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-500 text-lg">No calendars found</p>
        <p className="text-gray-400">Add your first advent calendar to get started</p>
      </div>
    );
  }

    const tableInstance = useCalendarsTable(data);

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
              <tr key={row.id}>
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
            ))}
          </tbody>
        </table>
      </div>
    );
}
