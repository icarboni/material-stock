import { AlertTriangle, CheckCircle2, History } from "lucide-react";
import { useEffect, useRef } from "react";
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
import type { VariantEconomics } from "~/.server/material-stock/domain/production/variant-economics";
import { EmptyState } from "~/components/empty-state";
import { Fact, FactList } from "~/components/fact-list";
import { Page } from "~/components/page";
import { QuantityInput } from "~/components/quantity-input";
import { RequirementBadge } from "~/components/stock-status";
import { Text } from "~/components/text";
import { TruncatedText } from "~/components/truncated-text";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { ButtonGroup } from "~/components/ui/button-group";
import { Card, CardContent, CardFooter } from "~/components/ui/card";
import { FieldGroup, FieldLabel, FieldLegend, FieldSet } from "~/components/ui/field";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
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
        <ButtonGroup>
          {plan.units > 0 && (
            <Button asChild variant="outline">
              <Link to="/planner" preventScrollReset>
                Clear plan
              </Link>
            </Button>
          )}
          {recentSalesPath && (
            <Button asChild variant="outline">
              <Link
                to={recentSalesPath}
                preventScrollReset
                title="Plans what you sold in the last 30 days"
              >
                <History aria-hidden /> Fill from recent sales
              </Link>
            </Button>
          )}
        </ButtonGroup>
      }
    >
      {products.length === 0 ? (
        <EmptyState variant="card" title="Nothing to plan yet">
          Products appear here once your catalogue is synced.
        </EmptyState>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <VariantPicker products={products} quantities={quantities} />
          <PlanResult plan={plan} />
          {plan.units > 0 && (
            <Button asChild className="sticky bottom-4 z-10 lg:hidden">
              <a href="#plan">{summarize(plan)}</a>
            </Button>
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
    <Card asChild>
      <Form aria-label="Quantities to build">
        <FieldGroup variant="divided">
          {products.map((product) => (
            <FieldSet key={product.id} className="px-card py-4">
              <FieldLegend className="float-left">{product.name}</FieldLegend>
              <ul className="clear-both">
                {product.variants.map((variant) => (
                  <li
                    key={variant.id}
                    className="flex items-center justify-between gap-4 py-2"
                  >
                    <FieldLabel htmlFor={variant.id} className="min-w-0">
                      {variant.name}
                      <Text variant="detail">{describeCapacity(variant)}</Text>
                    </FieldLabel>
                    <QuantityInput
                      id={variant.id}
                      label={`${product.name}, ${variant.name}`}
                      value={quantities[variant.id] ?? 0}
                      onChange={(quantity) => setQuantity(variant.id, quantity)}
                    />
                  </li>
                ))}
              </ul>
            </FieldSet>
          ))}
        </FieldGroup>
        <noscript>
          <CardContent>
            <Button className="w-full">Update plan</Button>
          </CardContent>
        </noscript>
      </Form>
    </Card>
  );
}

function describeCapacity({ capacity }: VariantEconomics): string {
  if (!capacity) return "No bill of materials";
  return capacity.units === 0
    ? `Out of ${capacity.bottleneck.name.toLowerCase()}`
    : `Up to ${formatNumber(capacity.units)} on its own`;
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
      <section aria-label="Plan">
        <EmptyState variant="card" title="Your plan is empty">
          Add quantities to see the materials you need, what is missing and what
          to buy. "Fill from recent sales" plans what you sold in the last 30
          days.
        </EmptyState>
      </section>
    );
  }

  const { canBuildNow, withoutBom, totals, requirements } = plan;
  return (
    <section id="plan" aria-label="Plan" className="scroll-mt-20 space-y-5">
      <Alert variant={canBuildNow ? "success" : "default"}>
        {canBuildNow ? <CheckCircle2 aria-hidden /> : <AlertTriangle aria-hidden />}
        <div>
          <AlertTitle>{summarize(plan)}</AlertTitle>
          {withoutBom.length > 0 && (
            <AlertDescription>
              Not included below, because there is no bill of materials:{" "}
              {withoutBom.map(({ name }) => name).join(", ")}.
            </AlertDescription>
          )}
        </div>
      </Alert>

      <Card>
        <FactList className="grid-cols-2 sm:grid-cols-4">
          <Fact label="Sales value" value={formatMoney(totals.revenue)} />
          <Fact label="Material cost" value={formatMoney(totals.materialCost)} />
          <Fact label="Margin" value={formatMoney(totals.margin)} />
          <Fact label="To purchase" value={formatMoney(totals.purchaseCost)} />
        </FactList>
      </Card>

      {requirements.length > 0 && (
        <Card>
          <Table>
            <TableCaption>Materials needed for this plan</TableCaption>
            <TableHeader>
              <tr>
                <TableHead>Material</TableHead>
                <TableHead align="right">Need</TableHead>
                <TableHead align="right">In stock</TableHead>
                <TableHead align="right">Buy</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {requirements.map((item) => (
                <TableRow key={item.materialId}>
                  <TableHead scope="row" className="space-y-1">
                    <TruncatedText variant="cell">{item.name}</TruncatedText>
                    <RequirementBadge status={item.status} shortage={item.shortage} />
                  </TableHead>
                  <TableCell align="right">{formatNumber(item.required)}</TableCell>
                  <TableCell align="right">{formatNumber(item.inStock)}</TableCell>
                  <TableCell align="right">
                    {item.suggestedPurchase > 0 ? (
                      <>
                        <Text variant="strong">{formatNumber(item.suggestedPurchase)}</Text>
                        <Text variant="detail">
                          {formatMoney(item.purchaseCost)}
                          {item.supplier && (
                            <span className="max-sm:hidden">, {item.supplier}</span>
                          )}
                        </Text>
                      </>
                    ) : (
                      <Text>None</Text>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <CardFooter>
            Purchases cover the plan and refill stock to twice the reorder
            point. Suppliers are the last ones used for each material.
          </CardFooter>
        </Card>
      )}
    </section>
  );
}
