import { AlertTriangle, CheckCircle2, History, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Form, Link, useSearchParams } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import {
  ProductEconomicsSearcher,
  type ProductEconomics,
} from "~/.server/material-stock/application/catalog/product-economics-searcher";
import {
  parseDemand,
  ProductionPlanner,
  type SourcedProductionPlan,
} from "~/.server/material-stock/application/production/production-planner";
import { RecentDemandSearcher } from "~/.server/material-stock/application/production/recent-demand-searcher";
import type { RequirementStatus } from "~/.server/material-stock/domain/production/production-plan";
import type { VariantEconomics } from "~/.server/material-stock/domain/production/variant-economics";
import { EmptyState, Page } from "~/components/page";
import { Button, buttonVariants } from "~/components/ui/button";
import { formatMoney, formatNumber, pluralize } from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import { plannerPath } from "~/lib/paths";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [pageTitle("Planner")];
}

// The plan lives in the URL, so it can be shared or bookmarked, and the page
// works before JavaScript loads.
export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  const demand = parseDemand(new URL(request.url).searchParams);
  const [products, plan, recentDemand] = await Promise.all([
    container.get(ProductEconomicsSearcher).search(),
    container.get(ProductionPlanner).plan(demand),
    container.get(RecentDemandSearcher).search(new Date()),
  ]);
  return {
    products,
    plan,
    quantities: Object.fromEntries(demand),
    recentSalesPath: recentDemand.size > 0 ? plannerPath(recentDemand) : null,
  };
}

export default function Planner({
  loaderData: { products, plan, quantities, recentSalesPath },
}: Route.ComponentProps) {
  return (
    <Page
      title="Production planner"
      description="Choose what to build. Materials are shared across the whole plan, so you see what you will really run out of."
      actions={
        <div className="flex flex-wrap gap-3">
          {plan.units > 0 && (
            <Link
              to="/planner"
              preventScrollReset
              className={buttonVariants({ variant: "outline" })}
            >
              Clear plan
            </Link>
          )}
          {recentSalesPath && (
            <Link
              to={recentSalesPath}
              preventScrollReset
              title="Plans what you sold in the last 30 days"
              className={buttonVariants({ variant: "outline" })}
            >
              <History aria-hidden /> Fill from recent sales
            </Link>
          )}
        </div>
      }
    >
      {products.length === 0 ? (
        <div className="panel">
          <EmptyState title="Nothing to plan yet">
            Products appear here once your catalogue is synced.
          </EmptyState>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <VariantPicker products={products} quantities={quantities} />
          <PlanResult plan={plan} />
          {plan.units > 0 && (
            <a
              href="#plan"
              className={buttonVariants({
                size: "lg",
                className: "sticky bottom-4 z-10 shadow-lg lg:hidden",
              })}
            >
              {summarize(plan)}
            </a>
          )}
        </div>
      )}
    </Page>
  );
}

function VariantPicker({
  products,
  quantities,
}: {
  products: ProductEconomics[];
  quantities: Record<string, number>;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  // The URL only changes once the new plan has loaded. Quick edits build on the
  // latest request instead, so none of them is lost.
  const requested = useRef(searchParams);
  useEffect(() => {
    requested.current = searchParams;
  }, [searchParams]);

  function setQuantity(variantId: string, quantity: number) {
    const next = new URLSearchParams(requested.current);
    if (quantity > 0) next.set(variantId, String(quantity));
    else next.delete(variantId);
    requested.current = next;
    setSearchParams(next, { replace: true, preventScrollReset: true });
  }

  return (
    <Form className="panel" aria-label="Quantities to build">
      <div className="divide-y divide-border">
      {products.map((product) => (
        <fieldset key={product.id} className="px-4 py-4 sm:px-5">
          <legend className="float-left mb-1 text-sm font-semibold">
            {product.name}
          </legend>
          <ul className="clear-both">
            {product.variants.map((variant) => (
              <li
                key={variant.id}
                className="flex items-center justify-between gap-4 py-2"
              >
                <label htmlFor={variant.id} className="min-w-0 text-sm">
                  {variant.name}
                  <span className="block text-xs text-muted-foreground">
                    {describeCapacity(variant)}
                  </span>
                </label>
                <QuantityInput
                  id={variant.id}
                  label={`${product.name}, ${variant.name}`}
                  value={quantities[variant.id] ?? 0}
                  onChange={(quantity) => setQuantity(variant.id, quantity)}
                />
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
      </div>
      <noscript>
        <div className="border-t border-border p-5">
          <Button className="w-full">Update plan</Button>
        </div>
      </noscript>
    </Form>
  );
}

function describeCapacity({ capacity }: VariantEconomics): string {
  if (!capacity) return "No bill of materials";
  return capacity.units === 0
    ? `Out of ${capacity.bottleneck.name.toLowerCase()}`
    : `Up to ${formatNumber(capacity.units)} on its own`;
}

const MAX_QUANTITY = 9999;
const TYPING_PAUSE_MS = 300;

function QuantityInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow the URL when it changes elsewhere, e.g. "Clear plan" or Back.
  useEffect(() => setText(String(value)), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function update(next: string, delay: number) {
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const quantity = Math.trunc(Number(next)) || 0;
      onChange(Math.min(MAX_QUANTITY, Math.max(0, quantity)));
    }, delay);
  }

  const step = (by: number) => {
    const current = Math.trunc(Number(text)) || 0;
    update(String(Math.min(MAX_QUANTITY, Math.max(0, current + by))), 0);
  };
  const stepButton =
    "inline-flex size-10 items-center justify-center text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50 disabled:opacity-40";

  return (
    <div className="flex shrink-0 items-center overflow-hidden rounded-md border border-input bg-background">
      <button
        type="button"
        aria-label={`One less ${label}`}
        onClick={() => step(-1)}
        disabled={Number(text) <= 0}
        className={stepButton}
      >
        <Minus aria-hidden size={14} />
      </button>
      <input
        id={id}
        name={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_QUANTITY}
        value={text}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => update(event.currentTarget.value, TYPING_PAUSE_MS)}
        className="h-10 w-12 bg-transparent text-center text-base tabular-nums outline-none [appearance:textfield] focus-visible:bg-accent sm:text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label={`One more ${label}`}
        onClick={() => step(1)}
        disabled={Number(text) >= MAX_QUANTITY}
        className={stepButton}
      >
        <Plus aria-hidden size={14} />
      </button>
    </div>
  );
}

function summarize({ canBuildNow, units, requirements }: SourcedProductionPlan) {
  if (canBuildNow) {
    return units === 1
      ? "You can build this unit now"
      : `You can build all ${formatNumber(units)} units now`;
  }
  const shortages = requirements.filter(({ status }) => status === "short").length;
  return shortages > 0
    ? `${pluralize(shortages, "material")} short for this plan`
    : "Some material needs are unknown";
}

function PlanResult({ plan }: { plan: SourcedProductionPlan }) {
  if (plan.units === 0) {
    return (
      <section aria-label="Plan" className="panel">
        <EmptyState title="Your plan is empty">
          Add quantities to see the materials you need, what is missing and what
          to buy. "Fill from recent sales" plans what you sold in the last 30
          days.
        </EmptyState>
      </section>
    );
  }

  return (
    <section id="plan" aria-label="Plan" className="scroll-mt-20 space-y-6">
      <div className="panel">
        <div
          role="status"
          className="flex items-start gap-3 border-b border-border px-4 py-4 sm:px-5"
        >
          {plan.canBuildNow ? (
            <CheckCircle2 aria-hidden size={20} className="mt-0.5 shrink-0 text-success-text" />
          ) : (
            <AlertTriangle aria-hidden size={20} className="mt-0.5 shrink-0 text-warning-text" />
          )}
          <div>
            <h2 className="font-semibold">{summarize(plan)}</h2>
            {plan.withoutBom.length > 0 && (
              <p className="mt-1 text-sm text-muted-foreground">
                Not included below, because there is no bill of materials:{" "}
                {plan.withoutBom.map(({ name }) => name).join(", ")}.
              </p>
            )}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 px-4 py-5 sm:grid-cols-4 sm:px-5">
          <Total label="Sales value" value={plan.totals.revenue} />
          <Total label="Material cost" value={plan.totals.materialCost} />
          <Total label="Margin" value={plan.totals.margin} />
          <Total label="To purchase" value={plan.totals.purchaseCost} />
        </dl>
      </div>

      {plan.requirements.length > 0 && (
        <div className="panel overflow-x-auto">
          <table className="data-table">
            <caption className="sr-only">Materials needed for this plan</caption>
            <thead>
              <tr>
                <th scope="col">Material</th>
                <th scope="col" className="numeric">Need</th>
                <th scope="col" className="numeric">In stock</th>
                <th scope="col" className="numeric">Buy</th>
              </tr>
            </thead>
            <tbody>
              {plan.requirements.map((item) => (
                <tr key={item.materialId}>
                  <th scope="row" className="font-normal">
                    <span className="font-medium">{item.name}</span>
                    <span className="mt-1 block">
                      <StatusBadge status={item.status} shortage={item.shortage} />
                    </span>
                  </th>
                  <td className="numeric">{formatNumber(item.required)}</td>
                  <td className="numeric">{formatNumber(item.inStock)}</td>
                  <td className="numeric">
                    {item.suggestedPurchase > 0 ? (
                      <>
                        <span className="font-semibold">
                          {formatNumber(item.suggestedPurchase)}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {formatMoney(item.purchaseCost)}
                          {item.supplier && (
                            <span className="hidden sm:inline">
                              , {item.supplier}
                            </span>
                          )}
                        </span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">
            Purchases cover the plan and refill stock to twice the reorder
            point. Suppliers are the last ones used for each material.
          </p>
        </div>
      )}
    </section>
  );
}

function StatusBadge({
  status,
  shortage,
}: {
  status: RequirementStatus;
  shortage: number;
}) {
  if (status === "short") {
    return <span className="badge badge-danger">{formatNumber(shortage)} short</span>;
  }
  if (status === "reorder") {
    return <span className="badge badge-warning">Reorder after</span>;
  }
  return <span className="badge badge-success">Enough</span>;
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold">{formatMoney(value)}</dd>
    </div>
  );
}
