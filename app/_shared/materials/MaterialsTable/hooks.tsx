import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import type { RawMaterialWithCategory } from ".";

const currency = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

const useMaterialsTable = (
  data: RawMaterialWithCategory[] = []
): Table<RawMaterialWithCategory> => {
  const columns = useMemo<ColumnDef<RawMaterialWithCategory>[]>(
    () => [
      {
        id: "name",
        header: "Name",
        accessorFn: (row) => row?.name,
        sortType: "string",
      },
      {
        id: "categoryName",
        header: "Category",
        accessorFn: (row) => row?.categoryName,
        sortType: "string",
      },
      {
        id: "price",
        header: "Price",
        accessorFn: (row) => row?.price,
        cell: ({ getValue }) => currency.format(getValue<number>()),
        sortType: "basic",
      },
      {
        id: "stock",
        header: "Stock",
        accessorFn: (row) => row?.stock,
        cell: ({ row }) => {
          const { stock, reorderPoint } = row.original;
          const low = stock <= reorderPoint;
          return (
            <span className="inline-flex items-center gap-2">
              <span className="tabular-nums">{stock}</span>
              {low && <span className="badge badge-warning">Reorder</span>}
            </span>
          );
        },
        sortType: "basic",
      },
    ],
    []
  );

  return useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
};

export default useMaterialsTable;
