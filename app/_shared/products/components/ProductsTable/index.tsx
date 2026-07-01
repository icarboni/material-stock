import { Fragment } from "react";
import useProductsTable from "./hooks";
import { flexRender } from "@tanstack/react-table";
import { ChevronUp } from "lucide-react";
import type { ProductWithVariants } from "~/.server/material-stock/domain/product/product-with-variants";

interface ProductsTableProps {
  data: ProductWithVariants[];
}

export default function ProductsTable( { data } : ProductsTableProps ) {

  const tableInstance = useProductsTable(data);

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="table-ui">
        <thead role="columnheader">
          {tableInstance.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={() => header.column.toggleSorting()}
                >
                  {header.isPlaceholder ? null : (
                    <div className="flex items-center gap-2">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {tableInstance.getState().sorting?.[0]?.id ===
                        header.id && (
                        <ChevronUp
                          size={15}
                          style={{
                            transform: `rotate(${
                              tableInstance.getState().sorting?.[0]?.desc
                                ? 0
                                : 180
                            }deg)`,
                            transition: ".2s transform",
                          }}
                        />
                      )}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody>
          {tableInstance.getRowModel().rows.map((row) => (
            <Fragment key={row.id}>
              <tr className={row.depth > 0 ? "bg-muted/30" : ""}>
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    style={
                      cell.column.id === "name" && row.depth > 0
                        ? { paddingLeft: "2.5rem" }
                        : undefined
                    }
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
              {row.subRows.map((subRow) => (
                <tr key={subRow.id} className="bg-muted/30">
                  {subRow.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      style={
                        cell.column.id === "name"
                          ? { paddingLeft: "2.5rem" }
                          : undefined
                      }
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};
