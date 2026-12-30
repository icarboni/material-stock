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
import { formatNumber } from "~/lib/format";
import { cn } from "~/lib/utils";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Applied to the header and cells, e.g. to hide a column on phones. */
    className?: string;
  }
}

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;
const SORT_ICON = { asc: ArrowUp, desc: ArrowDown } as const;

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
    <div className="panel overflow-x-auto">
      <table className="data-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const { column } = header;
                const direction = column.getIsSorted();
                const Icon = direction ? SORT_ICON[direction] : ArrowUpDown;
                const label = flexRender(
                  column.columnDef.header,
                  header.getContext()
                );
                return (
                  <th
                    key={header.id}
                    scope="col"
                    className={column.columnDef.meta?.className}
                    aria-sort={direction ? ARIA_SORT[direction] : undefined}
                  >
                    {column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={column.getToggleSortingHandler()}
                        className="-mx-1 inline-flex items-center gap-1 rounded px-1 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        {label}
                        <Icon
                          aria-hidden
                          size={13}
                          className={direction ? "" : "opacity-40"}
                        />
                      </button>
                    ) : (
                      label
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.slice(0, limit).map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-accent/50">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn(cell.column.columnDef.meta?.className)}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > limit && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
          <p role="status" className="text-xs text-muted-foreground">
            {formatNumber(limit)} of {formatNumber(rows.length)} shown
          </p>
          <Button variant="outline" size="sm" onClick={() => setLimit(limit + rowsShown)}>
            Show more
          </Button>
        </div>
      )}
    </div>
  );
}
