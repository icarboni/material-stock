import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { format } from "date-fns";
import type { Order } from "~/.server/material-stock/domain/order/order";

const useOrdersTable = (data: Order[] = []): Table<Order> => {
  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        id: "id",
        header: "ID",
        accessorFn: (row: Order) => row?.orderNumber,
        sortType: "string",
      },
      {
        id: "customer",
        header: "Customer",
        accessorFn: (row: Order) => row?.customer.displayName,
        sortType: "string",
      },
      {
        id: "shippingAddress",
        header: "Shipping Address",
        accessorFn: (row: Order) =>
          row?.shippingAddress.address1 +
          " " +
          row?.shippingAddress.address2 +
          " " +
          row?.shippingAddress.city +
          " " +
          row?.shippingAddress.country +
          " " +
          row?.shippingAddress.zip,
        sortType: "string",
      },
      {
        id: "totalPrice",
        header: "Total Price",
        accessorFn: (row: Order) => row?.totalPrice,
      },
      {
        id: "shippingType",
        header: "Shipping Type",
        accessorFn: (row: Order) => row?.shippingType
      },
      {
        id: "createdAt",
        header: "Created at",
        accessorFn: (row: Order) => row?.createdAt,
        cell: ({ getValue }) => {
          const createdAt = getValue<string>();
          return <div>{format(new Date(createdAt), "dd/MM/yyyy HH:mm")}</div>;
        },
        sortType: "date",
      },
    ],
    []
  );

  return useReactTable({ columns, data, getCoreRowModel: getCoreRowModel() });
};

export default useOrdersTable;
