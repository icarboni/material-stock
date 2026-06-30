import { createColumnHelper, getCoreRowModel, useReactTable, type ColumnDef, type Table } from '@tanstack/react-table';
import { useMemo } from 'react';
import { format } from "date-fns";
import type { RawMaterial } from '~/.server/material-stock/domain/raw-material/raw-material';

const useMaterialsTable = (
  data: RawMaterial[] = []
): Table<RawMaterial> => {

    const columns = useMemo<ColumnDef<RawMaterial>[]>(
      () => [
        {
          id: "name",
          header: "Name",
          accessorFn: (row: RawMaterial) => row?.name,
          sortType: "string",
        },
        {
          id: "price",
          header: "Price",
          accessorFn: (row: RawMaterial) => row?.price,
          sortType: "string",
        },
        {
          id: "cateegory",
          header: "Category",
          accessorFn: (row: RawMaterial) => row?.categoryId,
          sortType: "string",
        },
        /*    {
          id: "createdAt",
          header: "Created at",
          accessorFn: (row: RawMaterial) => row?.createdAt,
          cell: ({ getValue }) => {
            const createdAt = getValue<string>();
            return <div>{format(new Date(createdAt), "dd/MM/yyyy HH:mm")}</div>;
          },
          sortType: "date",
        }, */
      ],
      []
    );

    return useReactTable({ columns, data, getCoreRowModel: getCoreRowModel() })

}

export default useMaterialsTable;