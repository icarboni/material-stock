import { Suspense } from "react";
import { Await } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/products/+types/route";
import { container } from "~/.server/inversify.config";
import { ProductRepository } from "~/.server/material-stock/domain/product/product-repository";

export function loader() {
  const app = container.get<ProductRepository>(ProductRepository);
  const products = app.getProducts();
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
          <table>
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Name</th>
                <th>Price</th>
                <th>Created At</th>
                <th>Updated At</th>
              </tr>
            </thead>
            <tbody>
              {resolvedData.map((product: any) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.price}</td>
                  <td>
                    {new Date(product.createdAt).toISOString().split("T")[0]}
                  </td>
                  <td>
                    {new Date(product.updatedAt).toISOString().split("T")[0]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Await>
    </Suspense>
  );
}
