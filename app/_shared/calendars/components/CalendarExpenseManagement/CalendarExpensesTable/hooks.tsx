import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import type { CalendarExpense } from "@prisma/client";
import { Check, Square } from "lucide-react";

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
        cell: ({ getValue }) =>
          getValue() ? <Check color="green" /> : <Square />,
        sortType: "string",
      },
      {
        id: "only24",
        header: "Only 24",
        accessorFn: (row: CalendarExpense) => row?.only24,
        cell: ({ getValue }) =>
          getValue() ? <Check color="green" /> : <Square />,
        sortType: "number",
      },
      {
        id: "paid",
        header: "Paid",
        accessorFn: (row: CalendarExpense) => row?.paid,
        cell: ({ getValue }) =>
          getValue() ? <Check color="green" /> : <Square />,
        sortType: "boolean",
      },
    ],
    []
  );

  return useReactTable({ columns, data, getCoreRowModel: getCoreRowModel() });
};

export default useCalendarExpensesTable;
