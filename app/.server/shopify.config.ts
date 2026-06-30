import "@shopify/shopify-api/adapters/web-api";
import {
  LATEST_API_VERSION,
  LogSeverity,
  shopifyApi,
} from "@shopify/shopify-api";
import { env } from "../config";
import { restResources } from "@shopify/shopify-api/rest/admin/2025-07";

const shopify = shopifyApi({
  // Placeholders keep the library from throwing at import time when no Shopify
  // credentials are set (e.g. DEMO_MODE). Real Shopify calls are only made when
  // DEMO_MODE is off and these are provided with real values.
  apiKey: env.SHOPIFY.CLIENT_KEY || "demo-api-key",
  apiSecretKey: env.SHOPIFY.API_SECRET_KEY || "demo-api-secret",
  hostName: env.SHOPIFY.HOST_NAME || "localhost:5173",
  appUrl: env.SHOPIFY.APP_API_URL || "http://localhost:5173",
  scopes: [
    "read_all_orders",
    "read_products",
    "write_products",
    "read_orders",
    "write_orders",
    "read_own_subscription_contracts",
    "write_own_subscription_contracts",
    "read_customers",
  ],
  isEmbeddedApp: false,
  apiVersion: LATEST_API_VERSION,
  restResources,
  logger: {
    level: LogSeverity.Error,
  },
});

export default shopify;
