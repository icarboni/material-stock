import { describe, expect, it } from "vitest";
import { aMaterial } from "../../testing/builders";
import { calculateCapacity, costVariant } from "./variant-economics";

describe("costVariant", () => {
  it("adds up materials and derives the margin", () => {
    const bom = [
      { material: aMaterial({ price: 0.04 }), quantityPerUnit: 60 },
      { material: aMaterial({ price: 0.45 }), quantityPerUnit: 2 },
    ];
    expect(costVariant(16, bom)).toEqual({
      materialCost: 3.3,
      margin: 12.7,
      marginRate: 12.7 / 16,
    });
  });

  it("reports a loss as a negative margin", () => {
    const bom = [{ material: aMaterial({ price: 12 }), quantityPerUnit: 1 }];
    expect(costVariant(10, bom)).toMatchObject({ margin: -2, marginRate: -0.2 });
  });

  it("has no margin rate for a free variant", () => {
    const bom = [{ material: aMaterial({ price: 1 }), quantityPerUnit: 1 }];
    expect(costVariant(0, bom)?.marginRate).toBeNull();
  });

  it("is unknown without a bill of materials, not free", () => {
    expect(costVariant(10, [])).toBeNull();
  });
});

describe("calculateCapacity", () => {
  it("is set by the material that runs out first", () => {
    const box = aMaterial({ id: "box", name: "Box", stock: 9 });
    const ribbon = aMaterial({ stock: 22 });
    expect(
      calculateCapacity([
        { material: ribbon, quantityPerUnit: 2 },
        { material: box, quantityPerUnit: 1 },
      ])
    ).toEqual({ units: 9, bottleneck: { id: "box", name: "Box" } });
  });

  it("counts only whole units", () => {
    const material = aMaterial({ stock: 11 });
    expect(calculateCapacity([{ material, quantityPerUnit: 4 }])?.units).toBe(2);
  });

  it("is never negative, even if stock was oversold", () => {
    const material = aMaterial({ stock: -5 });
    expect(calculateCapacity([{ material, quantityPerUnit: 1 }])?.units).toBe(0);
  });

  it("is unknown without a bill of materials, not unlimited", () => {
    expect(calculateCapacity([])).toBeNull();
  });
});
