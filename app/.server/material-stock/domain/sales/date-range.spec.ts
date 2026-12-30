import { describe, expect, it } from "vitest";
import { isWithin, splitRange, trailingRanges } from "./date-range";

const now = new Date("2026-03-15T12:00:00Z");

describe("trailingRanges", () => {
  const { current, previous } = trailingRanges(now, 30);

  it("puts the previous period directly before the current one", () => {
    expect(previous.end).toEqual(current.start);
    expect(current.end.getTime() - current.start.getTime()).toBe(
      previous.end.getTime() - previous.start.getTime()
    );
  });

  it("includes this moment, and a boundary only once", () => {
    expect(isWithin(now, current)).toBe(true);
    expect([current, previous].filter((range) => isWithin(current.start, range))).toEqual([
      current,
    ]);
  });
});

it("splits a period without gaps, even when it does not divide evenly", () => {
  const { current } = trailingRanges(now, 365);
  const parts = splitRange(current, 12);
  expect(parts).toHaveLength(12);
  expect(parts[0].start).toEqual(current.start);
  expect(parts[11].end).toEqual(current.end);
  expect(parts.slice(1).every((part, i) => +part.start === +parts[i].end)).toBe(true);
});
