import { CookieNotFound } from "@shopify/shopify-api";
import { redirect } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/api/auth/callback/+types/route";
import { commitSession, getSession } from "~/.server/sessions.config";

import shopify from "~/.server/shopify.config";
import { env } from "~/config";

export async function loader({ request }: Route.LoaderArgs) {
  try {
    const callback = await shopify.auth.callback({
      rawRequest: request,
    });

    const cookie = await getSession(request.headers.get("Cookie"));
    cookie.set("session", callback.session);

    return redirect("/", {
      headers: {
        "Set-Cookie": await commitSession(cookie),
      },
    });
  } catch (error) {
    if (error instanceof CookieNotFound) {
      return await shopify.auth.begin({
        shop: shopify.utils.sanitizeShop(env.SHOPIFY.SHOP!, true) || "",
        callbackPath: "/api/auth/callback",
        isOnline: false,
        rawRequest: request,
      });
    }
    console.error("Error during Shopify auth callback:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
