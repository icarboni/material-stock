import { createColumnHelper, getCoreRowModel, useReactTable, type ColumnDef, type Table } from '@tanstack/react-table';
import { useMemo } from 'react';
import { format } from "date-fns";
import type { Product } from '~/.server/material-stock/domain/product/product';

const useProductsTable = (
  data: Product[] = []
): Table<Product> => {

    const columns = useMemo<ColumnDef<Product>[]>(
      () => [
        {
          id: "name",
          header: "Name",
          accessorFn: (row: Product) => row?.name,
          sortType: "string",
        },
        {
          id: "price",
          header: "Price",
          accessorFn: (row: Product) => row?.price,
          sortType: "string",
        },
        {
          id: "createdAt",
          header: "Created at",
          accessorFn: (row: Product) => row?.createdAt,
          cell: ({ getValue }) => {
            const createdAt = getValue<string>();
            return <div>{format(new Date(createdAt), "dd/MM/yyyy HH:mm")}</div>;
          },
          sortType: "date",
        },
      ],
      []
    );

    return useReactTable({ columns, data, getCoreRowModel: getCoreRowModel() })

}

export default useProductsTable;