import { describe, expect, it } from "vitest";
import { roundMoney, sumMoney } from "./money";

describe("roundMoney", () => {
  it.each([
    [1.005, 1.01],
    [-1.005, -1.01],
    [0.1 + 0.2, 0.3],
    [2, 2],
  ])("rounds %d to %d", (amount, expected) => {
    expect(roundMoney(amount)).toBe(expected);
  });
});

describe("sumMoney", () => {
  it("rounds the total, not each amount", () => {
    expect(sumMoney([0.004, 0.004, 0.004])).toBe(0.01);
  });

  it("is zero for no amounts", () => {
    expect(sumMoney([])).toBe(0);
  });
});
