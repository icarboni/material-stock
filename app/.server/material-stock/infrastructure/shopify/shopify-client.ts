import "@shopify/shopify-api/adapters/web-api";
import {
  GraphqlQueryError,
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
  return (query, variables) =>
    retryWhenThrottled(
      async () => (await client.request(query, { variables })).data
    );
}

const MAX_ATTEMPTS = 6;
const RETRY_DELAY_MS = 2000;

/**
 * Shopify allows a burst of queries and then refuses more until its budget
 * refills, which a long order history can reach. Other errors are not retried.
 */
export async function retryWhenThrottled<T>(
  run: () => Promise<T>,
  wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (attempt === MAX_ATTEMPTS || !isThrottled(error)) throw error;
      await wait(RETRY_DELAY_MS);
    }
  }
}

function isThrottled(error: unknown): boolean {
  return (
    error instanceof GraphqlQueryError &&
    JSON.stringify(error.body ?? null).includes('"THROTTLED"')
  );
}
