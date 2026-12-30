import { redirect } from "react-router";
import { createSessionCookie } from "~/.server/auth/session";
import { config } from "~/.server/config";
import { getShopify } from "~/.server/material-stock/infrastructure/shopify/shopify-client";
import type { Route } from "./+types/route";

export async function loader({ request }: Route.LoaderArgs) {
  if (config.demoMode) return redirect("/");

  try {
    const shopify = getShopify();
    const { session } = await shopify.auth.callback({ rawRequest: request });

    // This app serves one shop. A valid login to another must not open it.
    if (session.shop !== shopify.utils.sanitizeShop(config.shopify.shop ?? "")) {
      return new Response("This app is not available for that shop.", {
        status: 403,
      });
    }
    if (!session.accessToken) throw new Error("Shopify returned no access token.");

    return redirect("/", {
      headers: {
        "Set-Cookie": await createSessionCookie({
          shop: session.shop,
          accessToken: session.accessToken,
        }),
      },
    });
  } catch (error) {
    console.error("Shopify login failed:", error);
    return new Response("Could not sign in with Shopify. Please try again.", {
      status: 500,
    });
  }
}
