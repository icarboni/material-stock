import type { Order } from "~/.server/material-stock/domain/order/order";
import useOrdersSelectionTable from "./hooks";
import { flexRender } from "@tanstack/react-table";
import { ChevronUp, Loader2 } from "lucide-react";
import { useState } from "react";
import { generateLabelsPDF } from "./pdf-generator";

interface OrdersSelectionTableProps {
  data: Order[];
}

export default function OrdersSelectionTable({ data }: OrdersSelectionTableProps) {
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);
  const tableInstance = useOrdersSelectionTable(data, selectedOrders, setSelectedOrders);

  const handleSelectAll = () => {
    if (selectedOrders.size === data.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(data.map(order => order.id)));
    }
  };

  const handleGenerateLabels = async () => {
    const selectedOrdersData = data.filter(order => selectedOrders.has(order.id));
    if (selectedOrdersData.length === 0) {
      alert("Please select at least one order to generate labels.");
      return;
    }
    
    setIsGenerating(true);
    try {
      await generateLabelsPDF(selectedOrdersData);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-4">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSelectAll}
            className="inline-flex h-9 items-center rounded-md border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {selectedOrders.size === data.length ? "Deselect All" : "Select All"}
          </button>
          <span className="text-sm font-medium text-muted-foreground">
            {selectedOrders.size} of {data.length} orders selected
          </span>
        </div>
        <button
          onClick={handleGenerateLabels}
          disabled={selectedOrders.size === 0 || isGenerating}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
          {isGenerating ? "Generating PDF..." : "Generate Labels PDF"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="table-ui">
          <thead role="columnheader">
            {tableInstance.getHeaderGroups().map((headerGroup: any) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header: any) => (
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
            {tableInstance.getRowModel().rows.map((row: any) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell: any) => {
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
    </div>
  );
}
