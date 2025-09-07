import {
  data,
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { Session } from "@shopify/shopify-api";
import { env } from "./config";
import { commitSession, getSession } from "./.server/sessions.config";
import { redirect } from "react-router";
import { getToast } from "remix-toast";
import { ToastContainer } from "react-toastify";
import Navbar from "./_shared/layout/Navbar";
import Sidebar from "./_shared/layout/Sidebar";
import "./styles/table.css";
import "./styles/button.css";
import "./styles/modal.css";
import "./styles/input.css";
import { useEffect } from "react";
import { showToast } from "./_shared/utils/toast";
import toastStyles from "react-toastify/dist/ReactToastify.css?url";

export async function loader({ request }: Route.LoaderArgs) {
  const cookieHeader = request.headers.get("Cookie");

  const cookie = await getSession(cookieHeader);
  const { toast, headers } = await getToast(request);

  if (cookie.has("session")) {
    return data({ toast }, { headers });
  }

  if (env.NODE_ENV === "development") {
    const session = new Session({
      id: `offline_pink-stardust-test`,
      shop: "pink-stardust-test.myshopify.com",
      state: "some-state",
      isOnline: false,
      scopes: [
        "read_products",
        "write_products",
        "read_orders",
        "write_orders",
        "read_own_subscription_contracts",
        "write_own_subscription_contracts",
        "read_customers",
      ],
      accessToken: env.SHOPIFY.ACCESS_TOKEN,
      expires: undefined, // set if you have an expiry
    });
    cookie.set("session", session);

    return redirect("/", {
      headers: {
        "Set-Cookie": await commitSession(cookie),
      },
    });
  } else {
    redirect("/api/auth");
  }
}

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
  { rel: "stylesheet", href: toastStyles },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <div className="min-h-screen bg-gray-50 font-sans">
          <Navbar />
          <div className="flex">
            <Sidebar />
            <main
              className={
                "w-full min-h-[calc(100vh-64px)] bg-gray-50 transition-all duration-300 ease-in-out ml-0 md:ml-64 p-4 md:p-8"
              }
            >
              {children}
            </main>
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={2500} />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  const { toast } = loaderData || {};

  useEffect(() => {
    if (toast) {
      showToast(toast.message, { type: toast.type });
    }
  }, [toast]);

  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
