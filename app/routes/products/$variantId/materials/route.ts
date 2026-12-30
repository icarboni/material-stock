import { data, redirect } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { ProductEconomicsSearcher } from "~/.server/material-stock/application/catalog/product-economics-searcher";
import { productPath } from "~/lib/paths";
import type { Route } from "./+types/route";

/** Keeps links from before products had their own page working. */
export async function loader({ request, params }: Route.LoaderArgs) {
  await authenticate(request);
  const products = await container.get(ProductEconomicsSearcher).search();
  const product = products.find(({ variants }) =>
    variants.some(({ id }) => id === params.variantId)
  );
  if (!product) throw data(null, { status: 404 });
  return redirect(productPath(product.id, params.variantId), 301);
}
