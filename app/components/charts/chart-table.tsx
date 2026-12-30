import { Button } from "~/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

/** The numbers behind a chart, for anyone who prefers to read or copy them. */
export function ChartTable({
  label,
  columns,
  rows,
}: {
  label: string;
  columns: string[];
  rows: string[][];
}) {
  return (
    <details className="mt-3 text-xs">
      <Button asChild variant="link" size="inline">
        <summary>Show as table</summary>
      </Button>
      <div className="mt-2 max-h-64 overflow-auto" tabIndex={0} role="group" aria-label={label}>
        <Table size="sm">
          <TableCaption>{label}</TableCaption>
          <TableHeader>
            <tr>
              {columns.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </tr>
          </TableHeader>
          <TableBody>
            {rows.map(([name, ...values], index) => (
              <TableRow key={index}>
                <TableHead scope="row">{name}</TableHead>
                {values.map((value, column) => (
                  <TableCell key={column}>{value}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </details>
  );
}
