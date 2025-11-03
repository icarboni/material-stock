import {
  createColumnHelper,
  getCoreRowModel,
  getExpandedRowModel,
  useReactTable,
  type CellContext,
  type ColumnDef,
  type Table,
} from "@tanstack/react-table";
import { useMemo } from "react";
import type { OrderWithCalendars } from "~/.server/material-stock/domain/order/order";
import { StickyNote,  PackagePlus, Layers2, TreePalm } from "lucide-react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

const useCalendarsByOrderTable = (data: OrderWithCalendars[] = []): Table<OrderWithCalendars> => {
  const columns = useMemo<ColumnDef<OrderWithCalendars>[]>(
    () => [
      {
        id: "id",
        header: "id",
        accessorFn: (row: OrderWithCalendars) => row?.orderNumber,
        sortType: "string",
      },
      {
        id: "customer",
        header: "Customer",
        accessorFn: (row: OrderWithCalendars) => row?.customer.displayName,
        sortType: "string",
      },
      {
        id: "province",
        header: "Province",
        accessorFn: (row: OrderWithCalendars) => row?.shippingAddress.province,
        sortType: "string",
      },
      {
        id: "shippingPrice",
        header: "ShippingPrice",
        accessorFn: (row: OrderWithCalendars) => row?.shippingPrice,
        sortType: "string",
      },
      {
        id: "totalPrice",
        header: "Total Price",
        accessorFn: (row: OrderWithCalendars) => row?.totalPrice,
        sortType: "number",
      },
      {
        id: "notes",
        header: "Notes",
        cell: ({ row }: CellContext<OrderWithCalendars, unknown>) => {
          const notes = row.original.notes;
          const extraProd = row.original.extraProd;
          const canarias = row.original.shippingPrice > 4.99;
          const double = row.original.calendars.length > 1;


          return (
            <div className="flex items-center gap-2">
              { !!notes && (
              <HoverCard>
                <HoverCardTrigger>
                  <StickyNote color="red"/>
                </HoverCardTrigger>
                <HoverCardContent>{String(notes)}</HoverCardContent>
              </HoverCard>
              ) }
              { !!extraProd && (
              <HoverCard>
                <HoverCardTrigger>
                  <PackagePlus color="orange"/>
                </HoverCardTrigger>
                <HoverCardContent>{String(extraProd)}</HoverCardContent>
              </HoverCard>
              ) }
              {!!canarias && (
                  <TreePalm  color="green"/>
              ) }
              {!!double && (
                  <Layers2 color="purple"/>
              ) }
            </div>
          );
        },
        sortType: "string",
      }
    ],
    []
  );

  return useReactTable({
    columns,
    data,
    getRowCanExpand: (row) => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
  });
};

export default useCalendarsByOrderTable;
