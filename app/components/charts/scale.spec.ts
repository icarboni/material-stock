import { describe, expect, it } from "vitest";
import { niceCeiling, smoothPath } from "./scale";

it.each([
  [0, 1],
  [7, 8],
  [180, 200],
  [210, 300],
  [620, 800],
  [1000, 1000],
])("rounds an axis maximum of %d up to %d", (value, expected) => {
  expect(niceCeiling(value)).toBe(expected);
});

describe("smoothPath", () => {
  const numbers = (path: string) => path.match(/-?[\d.]+/g)?.map(Number) ?? [];

  it("passes through every point", () => {
    const path = smoothPath([{ x: 0, y: 10 }, { x: 3, y: 4 }, { x: 6, y: 8 }]);
    expect(path.startsWith("M0 10C")).toBe(true);
    expect(path).toContain("3 4C");
    expect(path.endsWith("6 8")).toBe(true);
  });

  it("never leaves the range of its values", () => {
    const ys = [0, 0, 90, 5, 5, 60, 100, 0];
    const drawn = numbers(smoothPath(ys.map((y, x) => ({ x, y }))));
    const drawnY = drawn.filter((_, index) => index % 2 === 1);
    expect(Math.min(...drawnY)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...drawnY)).toBeLessThanOrEqual(100);
  });
});
