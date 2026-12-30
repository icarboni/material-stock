import { z } from "zod";

/** Values that appear in this public repository and so can never be a secret. */
const PUBLISHED_SECRETS = ["change-me", "dev-session-secret"];
const MIN_SECRET_LENGTH = 32;
const DEVELOPMENT_SECRET = "development-only-session-secret";

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const EnvSchema = z.object({
  NODE_ENV: optionalString,
  DEMO_MODE: optionalString,
  DATABASE_URL: optionalString,
  SESSION_SECRET: optionalString,
  SHOPIFY_SHOP: optionalString,
  SHOPIFY_HOST_NAME: optionalString,
  SHOPIFY_CLIENT_KEY: optionalString,
  SHOPIFY_API_SECRET_KEY: optionalString,
  // Older names. Vite can expose VITE_* variables to the browser, so the
  // unprefixed names above are preferred.
  VITE_SHOPIFY_SHOP: optionalString,
  VITE_SHOPIFY_HOST_NAME: optionalString,
  VITE_SHOPIFY_CLIENT_KEY: optionalString,
  VITE_SHOPIFY_API_SECRET_KEY: optionalString,
});

export interface AppConfig {
  isProduction: boolean;
  /** Runs on sample data, without Shopify and without writes. */
  demoMode: boolean;
  /** Demo mode needs no database: without one, sample data stays in memory. */
  dataSource: "postgres" | "memory";
  /** Undefined in demo mode, which has no sessions to sign. */
  sessionSecret: string | undefined;
  shopify: {
    shop?: string;
    hostName?: string;
    clientKey?: string;
    apiSecretKey?: string;
  };
}

export class ConfigError extends Error {
  override name = "ConfigError";
}

/**
 * Turns environment variables into configuration, failing closed: anything that
 * is not explicitly development or test is treated as production.
 */
export function parseConfig(
  source: Record<string, string | undefined>
): AppConfig {
  const env = EnvSchema.parse(source);
  const isProduction = env.NODE_ENV !== "development" && env.NODE_ENV !== "test";
  const demoMode = env.DEMO_MODE === "true";

  if (!demoMode && !env.DATABASE_URL) {
    throw new ConfigError(
      "DATABASE_URL is required unless DEMO_MODE is \"true\"."
    );
  }

  return {
    isProduction,
    demoMode,
    dataSource: env.DATABASE_URL ? "postgres" : "memory",
    sessionSecret: demoMode
      ? undefined
      : resolveSessionSecret(env.SESSION_SECRET, isProduction),
    shopify: {
      shop: env.SHOPIFY_SHOP ?? env.VITE_SHOPIFY_SHOP,
      hostName: env.SHOPIFY_HOST_NAME ?? env.VITE_SHOPIFY_HOST_NAME,
      clientKey: env.SHOPIFY_CLIENT_KEY ?? env.VITE_SHOPIFY_CLIENT_KEY,
      apiSecretKey:
        env.SHOPIFY_API_SECRET_KEY ?? env.VITE_SHOPIFY_API_SECRET_KEY,
    },
  };
}

function resolveSessionSecret(
  secret: string | undefined,
  isProduction: boolean
): string {
  if (!isProduction) return secret ?? DEVELOPMENT_SECRET;

  if (!secret) {
    throw new ConfigError("SESSION_SECRET is required in production.");
  }
  if (
    secret.length < MIN_SECRET_LENGTH ||
    PUBLISHED_SECRETS.some((published) => secret.includes(published))
  ) {
    throw new ConfigError(
      `SESSION_SECRET must be a private random value of at least ${MIN_SECRET_LENGTH} characters.`
    );
  }
  return secret;
}

// Evaluated when the server bundle loads, so a bad configuration stops startup.
export const config = parseConfig(process.env);
