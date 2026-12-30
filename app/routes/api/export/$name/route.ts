import { data } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { parsePeriod } from "~/.server/material-stock/application/analytics/sales-analyst";
import {
  parseExportName,
  TableExporter,
} from "~/.server/material-stock/application/export/table-exporter";
import type { Route } from "./+types/route";

// Without it, Excel does not recognise UTF-8 and breaks accented names.
const BYTE_ORDER_MARK = "\uFEFF";

export async function loader({ request, params }: Route.LoaderArgs) {
  await authenticate(request);
  const name = parseExportName(params.name);
  if (!name) throw data(null, { status: 404 });

  const now = new Date();
  const period = parsePeriod(new URL(request.url).searchParams.get("days"));
  const csv = await container.get(TableExporter).export(name, { period, now });
  const fileName = `${name}-${now.toISOString().slice(0, 10)}.csv`;

  return new Response(BYTE_ORDER_MARK + csv, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Content-Type": "text/csv; charset=utf-8",
    },
  });
}
