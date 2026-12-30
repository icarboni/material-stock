import { authenticate } from "~/.server/auth/authenticate";
import { container } from "~/.server/inversify.config";
import { SearchIndexBuilder } from "~/.server/material-stock/application/search/search-index-builder";
import type { Route } from "./+types/route";

export async function loader({ request }: Route.LoaderArgs) {
  await authenticate(request);
  return container.get(SearchIndexBuilder).build();
}
