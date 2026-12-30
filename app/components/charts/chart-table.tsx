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
      <summary className="text-link w-fit cursor-pointer">Show as table</summary>
      <div className="mt-2 max-h-64 overflow-auto rounded-md border border-border" tabIndex={0}>
        <table className="w-full text-left">
          <caption className="sr-only">{label}</caption>
          <thead className="sticky top-0 bg-muted text-muted-foreground">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className="px-3 py-2 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...values], index) => (
              <tr key={index} className="border-t border-border">
                <th scope="row" className="px-3 py-1.5 font-normal">{name}</th>
                {values.map((value, column) => (
                  <td key={column} className="px-3 py-1.5">{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
