import useMaterialsTable from "./hooks";
import { flexRender } from "@tanstack/react-table";
import { ChevronUp } from "lucide-react";
import type { RawMaterial } from "~/.server/material-stock/domain/raw-material/raw-material";

export type RawMaterialWithCategory = RawMaterial & { categoryName: string };

interface MaterialsTableProps {
  data: RawMaterialWithCategory[];
}

export default function MaterialsTable( { data } : MaterialsTableProps ) {

  const tableInstance = useMaterialsTable(data);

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
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => {
                return (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
