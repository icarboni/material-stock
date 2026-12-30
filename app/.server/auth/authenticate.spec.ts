import { afterEach, describe, expect, it, vi } from "vitest";

const connection = { shop: "test.myshopify.com", accessToken: "token" };

async function loadAuth(env: Record<string, string>) {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  const { authenticate } = await import("./authenticate");
  const { createSessionCookie } = await import("./session");
  return { authenticate, createSessionCookie };
}

const live = {
  NODE_ENV: "production",
  DEMO_MODE: "false",
  DATABASE_URL: "postgresql://localhost/app",
  SESSION_SECRET: "k3J9x7Qm2Vb8Nf4Zp6Rt1Wc5Yh0LsDgA",
};
const request = (cookie?: string) =>
  new Request("https://app.test/products", { headers: cookie ? { cookie } : {} });

afterEach(() => vi.unstubAllEnvs());

describe("authenticate", () => {
  it("lets anyone read the demo", async () => {
    const { authenticate } = await loadAuth({ DEMO_MODE: "true" });
    expect(await authenticate(request())).toBeNull();
  });

  it("sends visitors without a session to log in", async () => {
    const { authenticate } = await loadAuth(live);
    const response: Response = await authenticate(request()).then(
      () => expect.fail("should not be allowed"),
      (thrown) => thrown
    );
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/api/auth");
  });

  it("accepts the cookie it issued and rejects a changed one", async () => {
    const { authenticate, createSessionCookie } = await loadAuth(live);
    const header = await createSessionCookie(connection);
    const cookie = header.split(";")[0];

    expect(header).toMatch(/HttpOnly; Secure; SameSite=Lax/);
    expect(await authenticate(request(cookie))).toEqual(connection);
    await expect(authenticate(request(cookie.slice(0, -4) + "AAAA"))).rejects.toBeInstanceOf(
      Response
    );
  });
});
