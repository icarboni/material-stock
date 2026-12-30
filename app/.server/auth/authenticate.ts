import { redirectDocument } from "react-router";
import { config } from "~/.server/config";
import type { ShopConnection } from "~/.server/material-stock/domain/shop/shop-connection";
import { readConnection } from "./session";

/**
 * Every loader and action must call this first. React Router runs loaders in
 * parallel and lets a client request one on its own, so a check in the root
 * loader would not protect the others. `architecture.spec.ts` enforces it.
 *
 * Returns null in demo mode, where sample data is public.
 */
export async function authenticate(
  request: Request
): Promise<ShopConnection | null> {
  if (config.demoMode) return null;

  const connection = await readConnection(request);
  if (!connection) throw redirectDocument("/api/auth");
  return connection;
}
