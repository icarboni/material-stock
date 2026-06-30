const {
  VITE_SHOPIFY_HOST_NAME,
  VITE_SHOPIFY_API_URL,
  VITE_SHOPIFY_CLIENT_KEY,
  VITE_SHOPIFY_API_SECRET_KEY,
  VITE_SHOPIFY_ACCESS_TOKEN,
  VITE_APP_API_URL,
  VITE_SHOPIFY_SHOP,
  SESSION_SECRET,
  DEMO_MODE,
  NODE_ENV,
} = process.env;

export const env = {
  NODE_ENV: NODE_ENV || "development",
  // When true, the app skips Shopify OAuth and runs entirely on seeded
  // database data, so it can be cloned and explored without a Shopify store.
  DEMO_MODE: DEMO_MODE === "true",
  SESSION_SECRET: SESSION_SECRET || "dev-session-secret-change-me",
  SHOPIFY: {
    API_URL: VITE_SHOPIFY_API_URL,
    CLIENT_KEY: VITE_SHOPIFY_CLIENT_KEY,
    API_SECRET_KEY: VITE_SHOPIFY_API_SECRET_KEY,
    ACCESS_TOKEN: VITE_SHOPIFY_ACCESS_TOKEN,
    HOST_NAME: VITE_SHOPIFY_HOST_NAME,
    APP_API_URL: VITE_APP_API_URL,
    SHOP: VITE_SHOPIFY_SHOP,
  },
};
