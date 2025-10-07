import "@shopify/shopify-api/adapters/web-api";
import {
  LATEST_API_VERSION,
  LogSeverity,
  shopifyApi,
} from "@shopify/shopify-api";
import { env } from "../config";
import { restResources } from "@shopify/shopify-api/rest/admin/2025-07";

const shopify = shopifyApi({
  apiKey: env.SHOPIFY.CLIENT_KEY || "",
  apiSecretKey: env.SHOPIFY.API_SECRET_KEY || "",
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
    level: LogSeverity.Debug,
  },
});

export default shopify;
