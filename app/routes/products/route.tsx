import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { CatalogSyncer } from "~/.server/material-stock/application/catalog/catalog-syncer";
import {
  ProductEconomicsSearcher,
  type ProductEconomics,
} from "~/.server/material-stock/application/catalog/product-economics-searcher";
import type { VariantEconomics } from "~/.server/material-stock/domain/production/variant-economics";
import { ProductIcon } from "~/components/icon";
import { EmptyState } from "~/components/empty-state";
import { Page } from "~/components/page";
import { SyncButton } from "~/components/sync-button";
import { Note, Text } from "~/components/text";
import { TruncatedText } from "~/components/truncated-text";
import { Alert } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Card } from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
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
  return (
    <Page
      title="Products"
      description="What each variant costs in materials, what it earns, and how many you can build from today's stock."
      actions={canSync && <SyncButton />}
    >
      {actionData?.error && <Alert variant="destructive">{actionData.error}</Alert>}
      {actionData?.synced !== undefined && (
        <Alert variant="success">
          {pluralize(actionData.synced, "product")} synced from Shopify.
        </Alert>
      )}
      {products.length === 0 ? (
        <EmptyState variant="card" title="No products yet">
          Sync your Shopify catalogue to see costs and margins here.
        </EmptyState>
      ) : (
        <ProductTable products={products} />
      )}
      <Note>
        Margins cover materials only, not labour, fees or shipping. "Can
        build" assumes all stock goes to that one variant.
      </Note>
    </Page>
  );
}

function ProductTable({ products }: { products: ProductEconomics[] }) {
  return (
    <Card>
      <Table>
        <TableCaption>Variants grouped by product</TableCaption>
        <TableHeader>
          <tr>
            <TableHead>Variant</TableHead>
            <TableHead align="right" className="max-sm:hidden">Price</TableHead>
            <TableHead align="right" className="max-md:hidden">Materials</TableHead>
            <TableHead align="right">Margin</TableHead>
            <TableHead align="right">Can build</TableHead>
            <TableHead className="max-lg:hidden">Limited by</TableHead>
          </tr>
        </TableHeader>
        {products.map((product) => (
          <TableBody key={product.id}>
            <TableRow variant="group">
              <TableHead scope="rowgroup" colSpan={6}>
                <span className="flex items-center gap-3">
                  <ProductIcon />
                  <TruncatedText variant="cell" link={{ to: productPath(product.id) }}>
                    {product.name}
                  </TruncatedText>
                </span>
              </TableHead>
            </TableRow>
            {product.variants.map((variant) => (
              <VariantRow key={variant.id} productId={product.id} variant={variant} />
            ))}
          </TableBody>
        ))}
      </Table>
    </Card>
  );
}

function VariantRow({
  productId,
  variant: { id, name, price, costing, capacity },
}: {
  productId: string;
  variant: VariantEconomics;
}) {
  const unknown = <Text>Unknown</Text>;
  return (
    <TableRow>
      <TableHead scope="row">
        <TruncatedText
          variant="cell"
          link={{ to: productPath(productId, id), variant: "link-subtle" }}
        >
          {name}
        </TruncatedText>
      </TableHead>
      <TableCell align="right" className="max-sm:hidden">{formatMoney(price)}</TableCell>
      <TableCell align="right" className="max-md:hidden">
        {costing ? formatMoney(costing.materialCost) : unknown}
      </TableCell>
      <TableCell align="right">
        {costing ? formatMoney(costing.margin) : unknown}
        {costing && costing.marginRate !== null && (
          <Text className="ml-2 inline-block w-9">{formatPercent(costing.marginRate)}</Text>
        )}
      </TableCell>
      <TableCell align="right">
        {capacity ? formatNumber(capacity.units) : <Badge>No BOM</Badge>}
      </TableCell>
      <TableCell className="max-lg:hidden">
        <Text>{capacity?.bottleneck.name ?? "Unknown"}</Text>
      </TableCell>
    </TableRow>
  );
}
