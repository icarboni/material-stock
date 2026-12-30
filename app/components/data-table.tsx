import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { CardFooter } from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { formatNumber } from "~/lib/format";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: "left" | "right";
    /** Layout only, e.g. to hide a column on phones. */
    className?: string;
  }
}

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;
const SORT_ICON = { asc: ArrowUp, desc: ArrowDown } as const;

/** A sortable table that fills the card around it. */
export function DataTable<T extends { id: string }>({
  caption,
  columns,
  data,
  initialSorting = [],
  rowsShown = Infinity,
}: {
  /** Describes the table to screen readers. */
  caption: string;
  columns: ColumnDef<T>[];
  data: T[];
  initialSorting?: SortingState;
  /** Long tables show this many rows at first, and as many more on request. */
  rowsShown?: number;
}) {
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [limit, setLimit] = useState(rowsShown);
  const table = useReactTable({
    columns,
    data,
    state: { sorting },
    onSortingChange: setSorting,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const { rows } = table.getRowModel();

  return (
    <>
      <Table>
        <TableCaption>{caption}</TableCaption>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map(({ id, column, getContext }) => {
                const { meta, header } = column.columnDef;
                const direction = column.getIsSorted();
                const Icon = direction ? SORT_ICON[direction] : ArrowUpDown;
                const label = flexRender(header, getContext());
                return (
                  <TableHead
                    key={id}
                    align={meta?.align}
                    className={meta?.className}
                    aria-sort={direction ? ARIA_SORT[direction] : undefined}
                  >
                    {column.getCanSort() ? (
                      <Button
                        variant="plain"
                        size="inline"
                        onClick={column.getToggleSortingHandler()}
                      >
                        {label}
                        <Icon aria-hidden className={direction ? undefined : "opacity-40"} />
                      </Button>
                    ) : (
                      label
                    )}
                  </TableHead>
                );
              })}
            </tr>
          ))}
        </TableHeader>
        <TableBody>
          {rows.slice(0, limit).map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map(({ id, column, getContext }) => (
                <TableCell
                  key={id}
                  align={column.columnDef.meta?.align}
                  className={column.columnDef.meta?.className}
                >
                  {flexRender(column.columnDef.cell, getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {rows.length > limit && (
        <CardFooter>
          <p role="status">
            {formatNumber(limit)} of {formatNumber(rows.length)} shown
          </p>
          <Button variant="outline" size="sm" onClick={() => setLimit(limit + rowsShown)}>
            Show more
          </Button>
        </CardFooter>
      )}
    </>
  );
}
