import type { RawMaterial } from "../raw-material/raw-material";
import { needsReorder } from "../raw-material/raw-material";
import { roundMoney, sumMoney } from "../shared/money";
import type { Variant } from "../variant/variant";
import type { BomLine } from "./bill-of-materials";

export interface PlannedVariant {
  variant: Variant;
  quantity: number;
  bom: BomLine[];
}

/**
 * - `short`: the plan needs more than is in stock.
 * - `reorder`: the plan can be built, but leaves stock at the reorder point or below.
 * - `ok`: enough remains.
 */
export type RequirementStatus = "short" | "reorder" | "ok";

export interface MaterialRequirement {
  materialId: string;
  name: string;
  required: number;
  inStock: number;
  /** How many units are missing to build the plan. */
  shortage: number;
  status: RequirementStatus;
  suggestedPurchase: number;
  purchaseCost: number;
}

export interface ProductionPlan {
  units: number;
  /** True when something is planned and every part of it can be built now. */
  canBuildNow: boolean;
  requirements: MaterialRequirement[];
  /** Planned variants whose needs are unknown, so they are not in the totals. */
  withoutBom: { id: string; name: string }[];
  totals: {
    revenue: number;
    materialCost: number;
    margin: number;
    purchaseCost: number;
  };
}

/** Purchases refill stock to this multiple of the reorder point. */
const TARGET_STOCK_FACTOR = 2;

/**
 * Order-up-to policy: when building the plan would leave a material at or below
 * its reorder point, buy enough to cover the plan and end at twice that point.
 */
export function suggestPurchase(
  material: Pick<RawMaterial, "stock" | "reorderPoint">,
  required: number
): number {
  const remaining = material.stock - required;
  if (!needsReorder({ stock: remaining, reorderPoint: material.reorderPoint })) {
    return 0;
  }
  return material.reorderPoint * TARGET_STOCK_FACTOR - remaining;
}

const STATUS_ORDER: Record<RequirementStatus, number> = {
  short: 0,
  reorder: 1,
  ok: 2,
};

/** Variants in one plan share stock, so their needs are added before comparing. */
export function planProduction(planned: PlannedVariant[]): ProductionPlan {
  const active = planned.filter(({ quantity }) => quantity > 0);
  const costed = active.filter(({ bom }) => bom.length > 0);

  const needs = new Map<string, { material: RawMaterial; required: number }>();
  for (const { quantity, bom } of costed) {
    for (const { material, quantityPerUnit } of bom) {
      const need = needs.get(material.id) ?? { material, required: 0 };
      need.required += quantityPerUnit * quantity;
      needs.set(material.id, need);
    }
  }

  const requirements = [...needs.values()]
    .map(toRequirement)
    .sort(
      (a, b) =>
        STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
        b.shortage - a.shortage ||
        a.name.localeCompare(b.name)
    );

  const revenue = sumMoney(
    costed.map(({ variant, quantity }) => variant.price * quantity)
  );
  const materialCost = sumMoney(
    [...needs.values()].map(({ material, required }) => material.price * required)
  );
  const withoutBom = active
    .filter(({ bom }) => bom.length === 0)
    .map(({ variant }) => ({ id: variant.id, name: variant.name }));

  return {
    units: active.reduce((total, { quantity }) => total + quantity, 0),
    canBuildNow:
      active.length > 0 &&
      withoutBom.length === 0 &&
      requirements.every(({ shortage }) => shortage === 0),
    requirements,
    withoutBom,
    totals: {
      revenue,
      materialCost,
      margin: roundMoney(revenue - materialCost),
      purchaseCost: sumMoney(requirements.map((r) => r.purchaseCost)),
    },
  };
}

function toRequirement({
  material,
  required,
}: {
  material: RawMaterial;
  required: number;
}): MaterialRequirement {
  const shortage = Math.max(0, required - material.stock);
  const suggestedPurchase = suggestPurchase(material, required);
  const leavesLowStock = needsReorder({
    stock: material.stock - required,
    reorderPoint: material.reorderPoint,
  });

  return {
    materialId: material.id,
    name: material.name,
    required,
    inStock: material.stock,
    shortage,
    status: shortage > 0 ? "short" : leavesLowStock ? "reorder" : "ok",
    suggestedPurchase,
    purchaseCost: roundMoney(suggestedPurchase * material.price),
  };
}
