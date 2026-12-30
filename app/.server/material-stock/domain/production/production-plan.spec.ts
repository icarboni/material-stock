import { describe, expect, it } from "vitest";
import { aMaterial, aVariant } from "../../testing/builders";
import { planProduction, suggestPurchase } from "./production-plan";

describe("suggestPurchase", () => {
  const material = { stock: 100, reorderPoint: 20 };

  it("suggests nothing while stock stays above the reorder point", () => {
    expect(suggestPurchase(material, 79)).toBe(0);
  });

  it("refills to twice the reorder point once it is reached", () => {
    expect(suggestPurchase(material, 80)).toBe(20);
  });

  it("covers the shortage as well as the refill", () => {
    expect(suggestPurchase(material, 130)).toBe(70);
  });

  it("buys only the shortage when no reserve is wanted", () => {
    expect(suggestPurchase({ stock: 5, reorderPoint: 0 }, 5)).toBe(0);
    expect(suggestPurchase({ stock: 5, reorderPoint: 0 }, 8)).toBe(3);
  });
});

describe("planProduction", () => {
  it("adds up shared materials, so a plan can fail when each part would fit", () => {
    const ribbon = aMaterial({ id: "ribbon", stock: 10, reorderPoint: 0, price: 0.5 });
    const bom = [{ material: ribbon, quantityPerUnit: 1 }];

    const plan = planProduction([
      { variant: aVariant(), quantity: 6, bom },
      { variant: aVariant(), quantity: 7, bom },
    ]);

    expect(plan.canBuildNow).toBe(false);
    expect(plan.requirements).toEqual([
      expect.objectContaining({
        materialId: "ribbon",
        required: 13,
        inStock: 10,
        shortage: 3,
        status: "short",
        suggestedPurchase: 3,
        purchaseCost: 1.5,
      }),
    ]);
  });

  it("can build using exactly the last of the stock, but flags the reorder", () => {
    const material = aMaterial({ stock: 10, reorderPoint: 5 });
    const plan = planProduction([
      { variant: aVariant(), quantity: 10, bom: [{ material, quantityPerUnit: 1 }] },
    ]);

    expect(plan.canBuildNow).toBe(true);
    expect(plan.requirements[0]).toMatchObject({
      shortage: 0,
      status: "reorder",
      suggestedPurchase: 10,
    });
  });

  it("totals sales, cost and margin", () => {
    const material = aMaterial({ price: 0.15, stock: 1000 });
    const plan = planProduction([
      {
        variant: aVariant({ price: 14 }),
        quantity: 3,
        bom: [{ material, quantityPerUnit: 7 }],
      },
    ]);

    expect(plan.units).toBe(3);
    expect(plan.totals).toEqual({
      revenue: 42,
      materialCost: 3.15,
      margin: 38.85,
      purchaseCost: 0,
    });
  });

  it("does not claim a variant without a bill of materials can be built", () => {
    const variant = aVariant({ id: "calendar", name: "Calendar", price: 19 });
    const plan = planProduction([{ variant, quantity: 2, bom: [] }]);

    expect(plan.canBuildNow).toBe(false);
    expect(plan.withoutBom).toEqual([{ id: "calendar", name: "Calendar" }]);
    expect(plan.totals.revenue).toBe(0);
  });

  it("lists the largest shortage first and sufficient materials last", () => {
    const need = (name: string, stock: number) => ({
      material: aMaterial({ name, stock, reorderPoint: 2 }),
      quantityPerUnit: 10,
    });
    const plan = planProduction([
      {
        variant: aVariant(),
        quantity: 1,
        bom: [need("plenty", 50), need("low", 11), need("short", 8), need("shorter", 1)],
      },
    ]);
    expect(plan.requirements.map(({ name }) => name)).toEqual([
      "shorter",
      "short",
      "low",
      "plenty",
    ]);
  });

  it("is empty and not buildable when nothing is planned", () => {
    const material = aMaterial();
    const plan = planProduction([
      { variant: aVariant(), quantity: 0, bom: [{ material, quantityPerUnit: 1 }] },
    ]);
    expect(plan).toMatchObject({ units: 0, canBuildNow: false, requirements: [] });
  });
});
