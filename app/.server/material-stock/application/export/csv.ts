export type CsvValue = string | number | Date | null;

/**
 * Builds a CSV file that spreadsheets open safely. Names come from customers,
 * and a text such as `=1+1` would otherwise run as a formula.
 */
export function toCsv(header: string[], rows: CsvValue[][]): string {
  return [header, ...rows].map((row) => row.map(toCell).join(",") + "\r\n").join("");
}

function toCell(value: CsvValue): string {
  if (value === null) return "";
  if (typeof value === "number") return String(value);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}
