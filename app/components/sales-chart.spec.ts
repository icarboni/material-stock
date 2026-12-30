import { expect, it } from "vitest";
import { niceCeiling } from "./sales-chart";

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
