import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import type { CalendarExpense } from "~/.server/material-stock/domain/calendar-expense/calendar-expense";
import { Check, Square } from "lucide-react";
import IsPackagingToggleButton from "./IsPackagingToggleButton";
import Only24ToggleButton from "./Only24ToggleButton";
import PaidToggleButton from "./PaidToggleButton";

const useCalendarExpensesTable = (data: CalendarExpense[] = []): Table<CalendarExpense> => {
  const columns = useMemo<ColumnDef<CalendarExpense>[]>(
    () => [
      {
        id: "description",
        header: "Description",
        accessorFn: (row: CalendarExpense) => row?.description,
        sortType: "string",
      },
      {
        id: "amount",
        header: "Amount",
        accessorFn: (row: CalendarExpense) => row?.amount,
        sortType: "string",
      },
      {
        id: "returnIVA",
        header: "Return IVA",
        accessorFn: (row: CalendarExpense) => row?.returnIVA,
        sortType: "string",
      },
      {
        id: "isPackaging",
        header: "Is Packaging",
        accessorFn: (row: CalendarExpense) => row?.isPackaging,
        cell: ({ row }) => (
          <IsPackagingToggleButton expense={row.original} />
        ),
        sortType: "boolean",
      },
      {
        id: "only24",
        header: "Only 24",
        accessorFn: (row: CalendarExpense) => row?.only24,
        cell: ({ row }) => (
          <Only24ToggleButton expense={row.original} />
        ),
        sortType: "boolean",
      },
      {
        id: "paid",
        header: "Paid",
        accessorFn: (row: CalendarExpense) => row?.paid,
        cell: ({ row }) => (
          <PaidToggleButton expense={row.original} />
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

export default useCalendarExpensesTable;
