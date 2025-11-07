import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { format } from "date-fns";
import type { Calendar } from "~/.server/material-stock/domain/calendar/calendar";
import { Check, Square } from "lucide-react";
import DecorationToggleButton from "./DecorationToggleButton";
import PreparedToggleButton from "./PreparedToggleButton";

const useCalendarsTable = (data: Calendar[] = []): Table<Calendar> => {
  const columns = useMemo<ColumnDef<Calendar>[]>(
    () => [
      {
        id: "id",
        header: "id",
        accessorFn: (row: Calendar) => row?.orderId,
        sortType: "string",
      },
      {
        id: "Name",
        header: "Name",
        accessorFn: (row: Calendar) => row?.calendarName,
        sortType: "string",
      },
      {
        id: "device",
        header: "Device",
        accessorFn: (row: Calendar) => row?.device,
        sortType: "string",
      },
      {
        id: "lockType",
        header: "Lock Type",
        accessorFn: (row: Calendar) => row?.lockType,
        sortType: "string",
      },
      {
        id: "productCount",
        header: "Product Count",
        accessorFn: (row: Calendar) => row?.productCount,
        cell: ({ getValue }) => (getValue() == "TWENTY_FOUR" ? 24 : 12),
        sortType: "number",
      },
      {
        id: "decoration",
        header: "Decoration",
        accessorFn: (row: Calendar) => row?.decoration,
        cell: ({ row }) => (
          <DecorationToggleButton calendar={row.original} />
        ),
        sortType: "boolean",
      },
      {
        id: "isPrepared",
        header: "Prepared",
        accessorFn: (row: Calendar) => row?.isPrepared,
        cell: ({ row }) => (
          <PreparedToggleButton calendar={row.original} />
        ),
        sortType: "boolean",
      },
    ],
    []
  );

  return useReactTable({ 
    columns, 
    data, 
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id, // Use stable ID for row keys
  });
};

export default useCalendarsTable;
