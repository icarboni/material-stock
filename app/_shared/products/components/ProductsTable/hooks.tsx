import { getCoreRowModel, useReactTable, type ColumnDef, type Table } from '@tanstack/react-table';
import { useMemo } from 'react';
import { format } from "date-fns";
import type { ProductWithVariants } from '~/.server/material-stock/domain/product/product-with-variants';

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
      /*         {
          id: "price",
          header: "Price",
          accessorFn: (row: Product) => row?.price,
          sortType: "string",
        }, */

      {
        id: "createdAt",
        header: "Created at",
        accessorFn: (row: ProductWithVariants) => row?.createdAt,
        cell: ({ getValue }) => {
          const createdAt = getValue<string>();
          return <div>{format(new Date(createdAt), "dd/MM/yyyy HH:mm")}</div>;
        },
        sortType: "date",
      },
    ],
    []
  );

  return useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    // Variants are rendered as expandable sub-rows; they share the
    // name/createdAt columns but are not full ProductWithVariants rows.
    getSubRows: (row) => row.variants as unknown as ProductWithVariants[],
  });
};

export default useProductsTable;