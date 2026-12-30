import { redirect } from "react-router";
import { readConnection } from "~/.server/auth/session";
import { config } from "~/.server/config";
import { getShopify } from "~/.server/material-stock/infrastructure/shopify/shopify-client";
import type { Route } from "./+types/route";

export async function loader({ request }: Route.LoaderArgs) {
  if (config.demoMode || (await readConnection(request))) return redirect("/");

  const shopify = getShopify();
  const shop = shopify.utils.sanitizeShop(config.shopify.shop ?? "");
  if (!shop) {
    return new Response("SHOPIFY_SHOP is missing or is not a valid shop domain.", {
      status: 500,
    });
  }

  return shopify.auth.begin({
    shop,
    callbackPath: "/api/auth/callback",
    isOnline: false,
    rawRequest: request,
  });
}
