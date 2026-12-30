import { describe, expect, it } from "vitest";
import { aBomEntry, aMaterial } from "../../testing/builders";
import { buildBillsOfMaterials } from "./bill-of-materials";

describe("buildBillsOfMaterials", () => {
  const paper = aMaterial({ id: "paper" });
  const ink = aMaterial({ id: "ink" });

  it("groups materials by variant", () => {
    const bills = buildBillsOfMaterials(
      [aBomEntry("a", "paper", 2), aBomEntry("a", "ink", 1), aBomEntry("b", "ink", 3)],
      [paper, ink]
    );

    expect(bills.get("a")).toEqual([
      { material: paper, quantityPerUnit: 2 },
      { material: ink, quantityPerUnit: 1 },
    ]);
    expect(bills.get("b")).toEqual([{ material: ink, quantityPerUnit: 3 }]);
  });

  it("merges a material listed twice, as both draw on the same stock", () => {
    const bills = buildBillsOfMaterials(
      [aBomEntry("a", "paper", 2), aBomEntry("a", "paper", 3)],
      [paper]
    );
    expect(bills.get("a")).toEqual([{ material: paper, quantityPerUnit: 5 }]);
  });

  it("ignores lines that consume nothing", () => {
    expect(buildBillsOfMaterials([aBomEntry("a", "paper", 0)], [paper]).size).toBe(0);
  });

  it("rejects unknown materials instead of understating a cost", () => {
    expect(() => buildBillsOfMaterials([aBomEntry("a", "gone", 1)], [paper])).toThrow(
      /unknown material gone/
    );
  });
});
