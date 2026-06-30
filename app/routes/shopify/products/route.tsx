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

export default function ShopifyProducts({ loaderData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Shopify products
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Live variants fetched directly from the Shopify GraphQL Admin API.
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="table-ui">
          <thead>
            <tr>
              <th>Product ID</th>
              <th>Name</th>
              <th>Created at</th>
              <th>Updated at</th>
            </tr>
          </thead>
          <tbody>
            {loaderData.map((product: any) => (
              <tr key={product.id}>
                <td className="font-mono text-xs">{product.id}</td>
                <td>{product.name}</td>
                <td>{product.createdAt.split("T")[0]}</td>
                <td>{product.updatedAt.split("T")[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
