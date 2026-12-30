import { describe, expect, it } from "vitest";
import { ConfigError, parseConfig } from "./config";

const secret = "k3J9x7Qm2Vb8Nf4Zp6Rt1Wc5Yh0LsDgA";
const live = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://localhost/app",
  SESSION_SECRET: secret,
};

describe("parseConfig", () => {
  it("accepts a complete production configuration", () => {
    expect(parseConfig(live)).toMatchObject({
      isProduction: true,
      demoMode: false,
      dataSource: "postgres",
      sessionSecret: secret,
    });
  });

  it.each([
    ["missing", undefined],
    ["blank", "  "],
    ["short", "abc123"],
    ["the sample value", "change-me-in-production-please-now"],
    ["the old default", "dev-session-secret-change-me-dev-session"],
  ])("refuses to start in production when the secret is %s", (_, SESSION_SECRET) => {
    expect(() => parseConfig({ ...live, SESSION_SECRET })).toThrow(ConfigError);
  });

  it("treats an unset NODE_ENV as production", () => {
    expect(() =>
      parseConfig({ DATABASE_URL: live.DATABASE_URL })
    ).toThrow(/SESSION_SECRET is required/);
  });

  it("requires a database outside demo mode", () => {
    expect(() => parseConfig({ ...live, DATABASE_URL: undefined })).toThrow(
      /DATABASE_URL is required/
    );
  });

  it("runs the demo in memory with no other settings", () => {
    expect(parseConfig({ NODE_ENV: "production", DEMO_MODE: "true" })).toMatchObject({
      demoMode: true,
      dataSource: "memory",
      sessionSecret: undefined,
    });
  });

  it("only enables demo mode for the exact value \"true\"", () => {
    expect(parseConfig({ ...live, DEMO_MODE: "1" }).demoMode).toBe(false);
  });

  it("prefers the unprefixed Shopify names", () => {
    const { shopify } = parseConfig({
      ...live,
      SHOPIFY_SHOP: "new",
      VITE_SHOPIFY_SHOP: "old",
      VITE_SHOPIFY_CLIENT_KEY: "key",
    });
    expect(shopify).toMatchObject({ shop: "new", clientKey: "key" });
  });
});
