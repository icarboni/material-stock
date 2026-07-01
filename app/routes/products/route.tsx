import { Suspense } from "react";
import { Await, Outlet } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/products/+types/route";
import { container } from "~/.server/inversify.config";
import { ProductWithVariantsSearcher } from "~/.server/material-stock/application/product/product-with-variant-searcher";
import ProductsTable from "~/_shared/products/components/ProductsTable";

export function loader() {
  const app = container.get<ProductWithVariantsSearcher>(ProductWithVariantsSearcher);
  const products = app.search();
  return products;
}

export default function Products({ loaderData }: Route.ComponentProps) {
  return (
    <div>
      <Suspense fallback={<div>Loading...</div>}>
        <Await
          resolve={loaderData}
          errorElement={<div>Error loading products</div>}
        >
          {(resolvedData) => (
            <div className="mx-auto max-w-6xl space-y-6">
              <header>
                <h1 className="text-2xl font-semibold tracking-tight">
                  Products
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Catalogue synced from Shopify, with their variants.
                </p>
              </header>
              <ProductsTable data={resolvedData} />
            </div>
          )}
        </Await>
      </Suspense>
      <Outlet />
    </div>
  );
}
