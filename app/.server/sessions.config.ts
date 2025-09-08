import type { Session } from "@shopify/shopify-api";
import { createCookieSessionStorage } from "react-router";
import { env } from "~/config";

type SessionData = {
  session: Session;
};

type SessionFlashData = {
  error: string;
};

const { getSession, commitSession, destroySession } =
  createCookieSessionStorage<SessionData, SessionFlashData>({
    // a Cookie from `createCookie` or the CookieOptions to create one
    cookie: {
      name: "_pink_admin_session",

      // all of these are optional
      domain:
        env.NODE_ENV !== "development" ? env.SHOPIFY.APP_API_URL : "localhost",
      // Expires can also be set (although maxAge overrides it when used in combination).
      // Note that this method is NOT recommended as `new Date` creates only one date on each server deployment, not a dynamic date in the future!
      //
      // expires: new Date(Date.now() + 60_000),
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
      path: "/",
      sameSite: "lax", // Changed from "none" to "lax" for better compatibility
      secrets: ["s3cret1"],
      secure: env.NODE_ENV !== "development", // Only secure in production
    },
  });

export { getSession, commitSession, destroySession };
