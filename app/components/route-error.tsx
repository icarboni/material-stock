import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { PageTitle } from "~/components/page";
import { Text } from "~/components/text";
import { Button } from "~/components/ui/button";

/** Exported by each page as its ErrorBoundary, so navigation stays usable. */
export function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-2 py-20 text-center">
      <Text>{notFound ? "404" : "Error"}</Text>
      <PageTitle>{notFound ? "Page not found" : "This page could not be loaded"}</PageTitle>
      <Text>
        {notFound
          ? "The link may be out of date, or the item was removed."
          : "Something went wrong on our side. Try again in a moment."}
      </Text>
      <Button asChild className="mt-4">
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  );
}
