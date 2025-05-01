import { getSession } from "~/.server/sessions.config";
import shopify from "~/.server/shopify.config";
import { env } from "~/config";
import type { Route } from "./+types/route";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request.headers.get("Cookie"));
  if (!session || !session.has("session")) {
    if (!env.SHOPIFY.SHOP) {
      return new Response("Missing shop parameter", { status: 400 });
    }

    return await shopify.auth.begin({
      shop: shopify.utils.sanitizeShop(env.SHOPIFY.SHOP, true) || "",
      callbackPath: "/api/auth/callback",
      isOnline: false,
      rawRequest: request,
    });
  }

  return new Response(null, { status: 200 });
}