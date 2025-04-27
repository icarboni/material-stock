import type { Route } from ".react-router/types/app/routes/shopify/products/+types/route";
import { redirect } from "react-router";
import { container } from "~/.server/inversify.config";
import { ShopifyProductRepository } from "~/.server/material-stock/domain/product/shopify-product-repository";
import { destroySession, getSession } from "~/.server/sessions.config";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request.headers.get("Cookie"));
  if (!session || !session.has("session")) {
    return redirect("/");
  }

  const shopifySession = session.get("session");
  if (!shopifySession) {
    return redirect("/", {
      headers: {
        "Set-Cookie": await destroySession(session),
      },
    });
  }

  try {
    const app = container.get<ShopifyProductRepository>(
      ShopifyProductRepository
    );
    const products = await app.getProducts(shopifySession);

    return products;
  } catch (error) {
    console.error("Error retrieving products:", error);
    return new Response("Internal Server Error" + error, { status: 500 });
  }
}

export function ShopifyProducts({ loaderData }: Route.ComponentProps) {
  return (
    <div>
      <h1>Shopify Products</h1>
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
          {loaderData.map((product: any) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.price}</td>
              <td>{new Date(product.createdAt).toISOString().split("T")[0]}</td>
              <td>{new Date(product.updatedAt).toISOString().split("T")[0]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
