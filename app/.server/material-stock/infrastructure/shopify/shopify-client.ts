import "@shopify/shopify-api/adapters/web-api";
import {
  LATEST_API_VERSION,
  LogSeverity,
  Session,
  shopifyApi,
  type Shopify,
} from "@shopify/shopify-api";
import { config, ConfigError } from "~/.server/config";
import type { ShopConnection } from "../../domain/shop/shop-connection";
import { ShopifyDisabledError } from "../../domain/shared/errors";

let shopify: Shopify | undefined;

export function getShopify(): Shopify {
  if (config.demoMode) throw new ShopifyDisabledError();
  shopify ??= createShopify();
  return shopify;
}

function createShopify(): Shopify {
  const { clientKey, apiSecretKey, hostName } = config.shopify;
  if (!clientKey || !apiSecretKey || !hostName) {
    throw new ConfigError(
      "SHOPIFY_CLIENT_KEY, SHOPIFY_API_SECRET_KEY and SHOPIFY_HOST_NAME are required to connect to Shopify."
    );
  }
  return shopifyApi({
    apiKey: clientKey,
    apiSecretKey,
    hostName: hostName.replace(/^https?:\/\//, ""),
    // The app only reads from Shopify, so it asks for nothing more.
    scopes: ["read_products", "read_orders", "read_all_orders", "read_customers"],
    isEmbeddedApp: false,
    apiVersion: LATEST_API_VERSION,
    logger: { level: LogSeverity.Error },
  });
}

export type ShopifyQuery = (
  query: string,
  variables: Record<string, unknown>
) => Promise<unknown>;

/** Runs GraphQL queries against one shop. Returns the unvalidated `data`. */
export function createShopifyQuery({
  shop,
  accessToken,
}: ShopConnection): ShopifyQuery {
  const client = new (getShopify().clients.Graphql)({
    session: new Session({
      id: `offline_${shop}`,
      shop,
      accessToken,
      state: "",
      isOnline: false,
    }),
  });
  return async (query, variables) =>
    (await client.request(query, { variables })).data;
}
