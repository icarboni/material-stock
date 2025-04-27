import { redirect } from "react-router";
import type { Route } from "~/../.react-router/types/app/routes/api/auth/callback/+types/route";
import { commitSession, getSession } from "~/.server/sessions.config";

import shopify from "~/.server/shopify.config";

export async function loader({ request }: Route.LoaderArgs) {
  const callback = await shopify.auth.callback({
    rawRequest: request,
    rawResponse: new Response(),
  });

  const cookie = await getSession(request.headers.get("Cookie"));
  cookie.set("session", callback.session);

  return redirect("/", {
    headers: {
      "Set-Cookie": await commitSession(cookie),
    },
  });
}
