import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type Table,
  type CellContext,
} from "@tanstack/react-table";
import { useMemo } from "react";
// @ts-ignore
import { format } from "date-fns";
import type { Order } from "~/.server/material-stock/domain/order/order";

const useOrdersSelectionTable = (
  data: Order[] = [],
  selectedOrders: Set<string>,
  setSelectedOrders: React.Dispatch<React.SetStateAction<Set<string>>>
): Table<Order> => {
  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        id: "select",
        header: "Select",
        cell: ({ row }: CellContext<Order, unknown>) => {
          const isSelected = selectedOrders.has(row.original.id);
          return (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => {
                const newSelected = new Set(selectedOrders);
                if (e.target.checked) {
                  newSelected.add(row.original.id);
                } else {
                  newSelected.delete(row.original.id);
                }
                setSelectedOrders(newSelected);
              }}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
            />
          );
        },
        enableSorting: false,
        enableHiding: false,
      },
      {
        id: "orderNumber",
        header: "Order Number",
        accessorFn: (row: Order) => row?.orderNumber,
      },
      {
        id: "customer",
        header: "Customer",
        accessorFn: (row: Order) => row?.customer.displayName,
      },
      {
        id: "shippingAddress",
        header: "Shipping Address",
        accessorFn: (row: Order) =>
          row?.shippingAddress.address1 +
          " " +
          (row?.shippingAddress.address2 || "") +
          " " +
          row?.shippingAddress.city +
          " " +
          row?.shippingAddress.province +
          " " +
          row?.shippingAddress.country +
          " " +
          row?.shippingAddress.zip,
      },
      {
        id: "notes",
        header: "Notes",
        accessorFn: (row: Order) => row?.notes,
      },
      {
        id: "app",
        header: "App",
        accessorFn: (row: Order) => row?.app,
      },
      {
        id: "createdAt",
        header: "Created at",
        accessorFn: (row: Order) => row?.createdAt,
        cell: ({ getValue }: CellContext<Order, unknown>) => {
          const createdAt = getValue() as string;
          return <div>{format(new Date(createdAt), "dd/MM/yyyy HH:mm")}</div>;
        },
      },
    ],
    [selectedOrders, setSelectedOrders]
  );

  return useReactTable({ columns, data, getCoreRowModel: getCoreRowModel() });
};

export default useOrdersSelectionTable;
