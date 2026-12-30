import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { buttonVariants } from "./ui/button";

/** Exported by each page as its ErrorBoundary, so navigation stays usable. */
export function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <p className="text-sm font-medium text-primary">
        {notFound ? "404" : "Error"}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        {notFound ? "Page not found" : "This page could not be loaded"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {notFound
          ? "The link may be out of date, or the item was removed."
          : "Something went wrong on our side. Try again in a moment."}
      </p>
      <Link to="/" className={buttonVariants({ className: "mt-6" })}>
        Back to dashboard
      </Link>
    </div>
  );
}
