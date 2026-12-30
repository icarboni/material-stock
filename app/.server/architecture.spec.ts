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

/** Classes for colour, type, corners and shadows, but not for text alignment. */
const LOOKS =
  /^(bg|border|divide|fill|font|leading|opacity|outline|ring|rounded|shadow|stroke|tracking)(-|$)|^text-(?!left|center|right|balance|pretty)/;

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

describe("pages only lay out shared components", () => {
  const pages = sourceFiles("routes").filter((file) => file.endsWith(".tsx"));

  it.each(pages)("%s", (file) => {
    const source = read(file);
    const classes = [...source.matchAll(/className="([^"]*)"/g)]
      .flatMap((match) => match[1].split(/\s+/))
      .map((name) => name.slice(name.lastIndexOf(":") + 1));

    expect(classes.filter((name) => LOOKS.test(name))).toEqual([]);
    expect(source.match(/<(button|input|select|table|th|td|label|dialog)\b/g)).toBeNull();
  });
});
