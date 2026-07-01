import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { format } from "date-fns";
import type { Order } from "~/.server/material-stock/domain/order/order";

const currency = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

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
          [
            row?.shippingAddress.address1,
            row?.shippingAddress.address2,
            row?.shippingAddress.city,
            row?.shippingAddress.country,
            row?.shippingAddress.zip,
          ]
            .filter(Boolean)
            .join(", "),
        sortType: "string",
      },
      {
        id: "totalPrice",
        header: "Total Price",
        accessorFn: (row: Order) => row?.totalPrice,
        cell: ({ getValue }) => currency.format(getValue<number>()),
        sortType: "basic",
      },
      {
        id: "shippingType",
        header: "Shipping Type",
        accessorFn: (row: Order) => row?.shippingType,
        sortType: "string",
      },
      {
        id: "createdAt",
        header: "Created at",
        accessorFn: (row: Order) => row?.createdAt,
        cell: ({ getValue }) => {
          const createdAt = getValue<string>();
          return <div>{format(new Date(createdAt), "dd/MM/yyyy")}</div>;
        },
        sortType: "datetime",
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

export default useOrdersTable;
