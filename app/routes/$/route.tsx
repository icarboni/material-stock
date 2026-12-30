import { data } from "react-router";
import { authenticate } from "~/.server/auth/authenticate";
import type { Route } from "./+types/route";

export { RouteError as ErrorBoundary } from "~/components/route-error";

export function meta() {
  return [{ title: "Page not found · Material Stock" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  throw data(null, { status: 404 });
}

export default function NotFound() {
  return null;
}
