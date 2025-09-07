import { Suspense } from "react";
import { Await } from "react-router";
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
    <Suspense fallback={<div>Loading...</div>}>
      <Await
        resolve={loaderData}
        errorElement={<div>Error loading products</div>}
      >
        {(resolvedData) => (
          <div className="mt-8 p-5">
            <ProductsTable data={resolvedData} />
          </div>
        )}
      </Await>
    </Suspense>
  );
}
