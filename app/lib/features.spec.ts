import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const APP = join(import.meta.dirname, "..");

/** Loads the menu, which search reads too, and the page with labels on or off. */
async function loadApp(labels?: boolean) {
  vi.resetModules();
  if (labels !== undefined) vi.doMock("~/lib/features", () => ({ FEATURES: { labels } }));
  const [{ PAGES }, route] = await Promise.all([
    import("~/components/layout/navigation"),
    import("~/routes/labels/route"),
  ]);
  const url = "http://localhost/labels";
  return {
    pages: PAGES.map(({ to }) => to),
    load: () =>
      route.loader({
        request: new Request(url),
        url: new URL(url),
        params: {},
        pattern: "/labels",
        context: {},
      } as Parameters<typeof route.loader>[0]),
  };
}

afterEach(() => {
  vi.doUnmock("~/lib/features");
});

describe("shipping labels", () => {
  it("are hidden from the menu, search and their own address", async () => {
    const { pages, load } = await loadApp();
    expect(pages).toContain("/orders");
    expect(pages).not.toContain("/labels");
    await expect(load()).rejects.toMatchObject({ init: { status: 404 } });
  });

  it("come back with one setting", async () => {
    const { pages, load } = await loadApp(true);
    expect(pages).toContain("/labels");
    await expect(load()).resolves.toHaveProperty("orders");
  });

  it("are not linked from anywhere else", () => {
    const linking = readdirSync(APP, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file) && !/\.spec\.tsx?$/.test(file))
      .filter((file) => readFileSync(join(APP, file), "utf8").includes('"/labels'));
    expect(linking).toEqual([join("components", "layout", "navigation.tsx")]);
  });
});
