import { data, Link } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { VariantBomSearcher } from "~/.server/material-stock/application/catalog/variant-bom-searcher";
import { EmptyState } from "~/components/page";
import { RouteDialog } from "~/components/route-dialog";
import { buttonVariants } from "~/components/ui/button";
import { formatMoney, formatNumber, formatPercent, pluralize } from "~/lib/format";
import type { Route } from "./+types/route";

export async function loader({ request, params }: Route.LoaderArgs) {
  await authenticate(request);
  const bom = await container.get(VariantBomSearcher).search(params.variantId);
  if (!bom) throw data(null, { status: 404 });
  return bom;
}

export default function VariantMaterials({
  loaderData: { productName, variant, lines },
}: Route.ComponentProps) {
  const { costing, capacity } = variant;

  return (
    <RouteDialog
      title={`${productName}, ${variant.name}`}
      description="Bill of materials for one unit."
      closeTo="/products"
    >
      {!costing || !capacity ? (
        <EmptyState title="No bill of materials">
          Cost and build capacity appear once this variant has materials.
        </EmptyState>
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-4 border-b border-border pb-5">
            <Figure label="Materials" value={formatMoney(costing.materialCost)} />
            <Figure
              label="Margin"
              value={
                costing.marginRate === null
                  ? formatMoney(costing.margin)
                  : `${formatMoney(costing.margin)} (${formatPercent(costing.marginRate)})`
              }
            />
            <Figure label="Can build" value={pluralize(capacity.units, "unit")} />
          </dl>
          <ul className="divide-y divide-border">
            {lines.map((line) => (
              <li
                key={line.materialId}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium">{line.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatNumber(line.quantityPerUnit)} per unit, {formatMoney(line.cost)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums">
                    {formatNumber(line.stock)} in stock
                  </p>
                  {line.materialId === capacity.bottleneck.id ? (
                    <span className="badge badge-warning mt-1">
                      Limits to {pluralize(line.unitsPossible, "unit")}
                    </span>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Enough for {formatNumber(line.unitsPossible)}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Link
            to={`/planner?${new URLSearchParams({ [variant.id]: String(Math.max(1, capacity.units)) })}`}
            className={buttonVariants({ className: "mt-5 w-full" })}
          >
            Plan a batch
          </Link>
        </>
      )}
    </RouteDialog>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
