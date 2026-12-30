import { createCookieSessionStorage, type SessionStorage } from "react-router";
import { config, ConfigError } from "~/.server/config";
import {
  ShopConnectionSchema,
  type ShopConnection,
} from "~/.server/material-stock/domain/shop/shop-connection";

interface SessionData {
  connection: ShopConnection;
}

const WEEK_SECONDS = 60 * 60 * 24 * 7;

let storage: SessionStorage<SessionData> | undefined;

function getStorage(): SessionStorage<SessionData> {
  if (!config.sessionSecret) {
    throw new ConfigError("Demo mode has no sessions.");
  }
  storage ??= createCookieSessionStorage<SessionData>({
    cookie: {
      // No `domain`: the cookie then belongs only to the host that set it.
      name: "material_stock_session",
      httpOnly: true,
      maxAge: WEEK_SECONDS,
      path: "/",
      sameSite: "lax",
      secrets: [config.sessionSecret],
      secure: config.isProduction,
    },
  });
  return storage;
}

export async function readConnection(
  request: Request
): Promise<ShopConnection | null> {
  const session = await getStorage().getSession(request.headers.get("Cookie"));
  const result = ShopConnectionSchema.safeParse(session.get("connection"));
  return result.success ? result.data : null;
}

/** Returns the `Set-Cookie` header value that signs the merchant in. */
export async function createSessionCookie(
  connection: ShopConnection
): Promise<string> {
  const session = await getStorage().getSession();
  session.set("connection", connection);
  return getStorage().commitSession(session);
}
