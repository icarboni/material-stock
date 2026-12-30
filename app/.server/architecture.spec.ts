import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const APP = join(import.meta.dirname, "..");

function sourceFiles(directory: string): string[] {
  return readdirSync(join(APP, directory), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.spec\.tsx?$/.test(file))
    .map((file) => join(directory, file));
}

const read = (file: string) => readFileSync(join(APP, file), "utf8");
const imports = (source: string) =>
  [...source.matchAll(/(?:from|import)\s+"([^"]+)"/g)].map((match) => match[1]);

describe("dependencies point inward", () => {
  it.each(sourceFiles(".server/material-stock/domain"))(
    "%s uses only the domain and Zod",
    (file) => {
      const outside = imports(read(file)).filter(
        (path) => path !== "zod" && (!path.startsWith(".") || /application|infrastructure/.test(path))
      );
      expect(outside).toEqual([]);
    }
  );

  it.each(sourceFiles(".server/material-stock/application"))(
    "%s does not know about infrastructure",
    (file) => {
      const outside = imports(read(file)).filter(
        (path) =>
          !["zod", "inversify"].includes(path) &&
          (!path.startsWith(".") || path.includes("infrastructure"))
      );
      expect(outside).toEqual([]);
    }
  );
});

describe("every page authenticates its own data", () => {
  const routes = sourceFiles("routes").filter((file) => !file.includes("api/auth"));

  it("finds the routes", () => {
    expect(routes.length).toBeGreaterThan(5);
  });

  it.each(routes)("%s", (file) => {
    const handlers = read(file)
      .split(/^export (?=async function|function|default)/m)
      .filter((block) => /^(async )?function (loader|action)\b/.test(block));

    for (const handler of handlers) {
      const [, firstStatement] = handler.split(/\) \{\n/, 2);
      expect(firstStatement).toMatch(/^\s*(const connection = )?await authenticate\(request\);/);
    }
  });
});
