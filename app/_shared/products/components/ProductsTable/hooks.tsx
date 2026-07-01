import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { Link } from "react-router";
import type { ProductWithVariants } from "~/.server/material-stock/domain/product/product-with-variants";

const currency = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

const useProductsTable = (
  data: ProductWithVariants[] = []
): Table<ProductWithVariants> => {
  const columns = useMemo<ColumnDef<ProductWithVariants>[]>(
    () => [
      {
        id: "name",
        header: "Name",
        accessorFn: (row: ProductWithVariants) => row?.name,
        sortType: "string",
      },
      {
        id: "price",
        header: "Price",
        accessorFn: (row) => (row as { price?: number }).price,
        cell: ({ row, getValue }) => {
          const price = getValue<number | undefined>();
          if (row.depth === 0 || price === undefined) {
            return <span className="text-muted-foreground">—</span>;
          }
          return currency.format(price);
        },
        sortType: "basic",
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => {
          if (row.depth === 0) return null;
          return (
            <Link
              to={`${row.original.id}/materials`}
              className="text-xs font-medium text-primary hover:underline"
            >
              View materials
            </Link>
          );
        },
      },
    ],
    []
  );

  return useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // Variants are rendered as expandable sub-rows; they share the name/price
    // columns but are not full ProductWithVariants rows (no `variants` field).
    getSubRows: (row) => row.variants as unknown as ProductWithVariants[],
  });
};

export default useProductsTable;
