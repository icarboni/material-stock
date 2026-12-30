import { Form, Link, useNavigation } from "react-router";
import { RefreshCw } from "lucide-react";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { CatalogSyncer } from "~/.server/material-stock/application/catalog/catalog-syncer";
import {
  ProductEconomicsSearcher,
  type ProductEconomics,
} from "~/.server/material-stock/application/catalog/product-economics-searcher";
import type { VariantEconomics } from "~/.server/material-stock/domain/production/variant-economics";
import { ProductIcon } from "~/components/illustrations";
import { EmptyState, Notice, Page } from "~/components/page";
import { Button } from "~/components/ui/button";
import { formatMoney, formatNumber, formatPercent, pluralize } from "~/lib/format";
import { pageTitle } from "~/lib/page-title";
import { productPath } from "~/lib/paths";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [pageTitle("Products")];
}

export async function loader({ request }: Route.LoaderArgs) {
  const connection = await authenticate(request);
  return {
    products: await container.get(ProductEconomicsSearcher).search(),
    canSync: connection !== null,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const connection = await authenticate(request);
  if (!connection) return { error: "The demo does not connect to Shopify." };

  try {
    return { synced: await container.get(CatalogSyncer).sync(connection) };
  } catch (error) {
    console.error("Product sync failed:", error);
    return { error: "Products could not be synced from Shopify. Try again." };
  }
}

export default function Products({
  loaderData: { products, canSync },
  actionData,
}: Route.ComponentProps) {
  const isSyncing = useNavigation().formMethod === "POST";

  return (
    <Page
      title="Products"
      description="What each variant costs in materials, what it earns, and how many you can build from today's stock."
      actions={
        canSync && (
          <Form method="post">
            <Button disabled={isSyncing}>
              <RefreshCw aria-hidden className={isSyncing ? "animate-spin" : ""} />
              {isSyncing ? "Syncing…" : "Sync from Shopify"}
            </Button>
          </Form>
        )
      }
    >
      {actionData?.error && (
        <Notice tone="danger">{actionData.error}</Notice>
      )}
      {actionData?.synced !== undefined && (
        <Notice tone="success">
          {pluralize(actionData.synced, "product")} synced from Shopify.
        </Notice>
      )}
      {products.length === 0 ? (
        <div className="panel">
          <EmptyState title="No products yet">
            Sync your Shopify catalogue to see costs and margins here.
          </EmptyState>
        </div>
      ) : (
        <ProductTable products={products} />
      )}
      <p className="text-xs text-muted-foreground">
        Margins cover materials only, not labour, fees or shipping. "Can
        build" assumes all stock goes to that one variant.
      </p>
    </Page>
  );
}

function ProductTable({ products }: { products: ProductEconomics[] }) {
  return (
    <div className="panel overflow-x-auto">
      <table className="data-table">
        <caption className="sr-only">Variants grouped by product</caption>
        <thead>
          <tr>
            <th scope="col">Variant</th>
            <th scope="col" className="numeric hidden sm:table-cell">Price</th>
            <th scope="col" className="numeric hidden md:table-cell">Materials</th>
            <th scope="col" className="numeric">Margin</th>
            <th scope="col" className="numeric">Can build</th>
            <th scope="col" className="hidden lg:table-cell">Limited by</th>
          </tr>
        </thead>
        {products.map((product) => (
          <tbody key={product.id} className="border-b border-border last:border-b-0">
            <tr className="bg-muted/40">
              <th scope="rowgroup" colSpan={6} className="font-semibold">
                <span className="flex items-center gap-3">
                  <ProductIcon name={product.name} />
                  <Link to={productPath(product.id)} className="text-link">
                    {product.name}
                  </Link>
                </span>
              </th>
            </tr>
            {product.variants.map((variant) => (
              <VariantRow key={variant.id} productId={product.id} variant={variant} />
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function VariantRow({
  productId,
  variant,
}: {
  productId: string;
  variant: VariantEconomics;
}) {
  const { costing, capacity } = variant;
  return (
    <tr className="transition-colors hover:bg-accent/50">
      <th scope="row" className="font-normal">
        <Link
          to={productPath(productId, variant.id)}
          className="font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {variant.name}
        </Link>
      </th>
      <td className="numeric hidden sm:table-cell">{formatMoney(variant.price)}</td>
      {costing ? (
        <>
          <td className="numeric hidden md:table-cell">
            {formatMoney(costing.materialCost)}
          </td>
          <td className="numeric">
            {formatMoney(costing.margin)}
            {costing.marginRate !== null && (
              <span className="ml-2 inline-block w-9 text-muted-foreground">
                {formatPercent(costing.marginRate)}
              </span>
            )}
          </td>
        </>
      ) : (
        <>
          <td className="numeric hidden text-muted-foreground md:table-cell">Unknown</td>
          <td className="numeric text-muted-foreground">Unknown</td>
        </>
      )}
      <td className="numeric font-medium">
        {capacity ? (
          formatNumber(capacity.units)
        ) : (
          <span className="badge badge-neutral">No BOM</span>
        )}
      </td>
      <td className="hidden text-muted-foreground lg:table-cell">
        {capacity?.bottleneck.name ?? "Unknown"}
      </td>
    </tr>
  );
}
