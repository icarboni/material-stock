import type { Variant } from "../variant/variant";
import { roundMoney, sumMoney } from "../shared/money";
import type { BomLine } from "./bill-of-materials";

export interface VariantCosting {
  /** Cost of the materials in one unit. Labour and overheads are not included. */
  materialCost: number;
  /** Price minus material cost. */
  margin: number;
  /** Margin as a share of the price, or null when the price is zero. */
  marginRate: number | null;
}

export interface BuildCapacity {
  /** Whole units that current stock allows, if only this variant is built. */
  units: number;
  /** The material that runs out first. */
  bottleneck: { id: string; name: string };
}

export interface VariantEconomics {
  id: string;
  name: string;
  price: number;
  /** Null when the variant has no bill of materials, as its cost is unknown. */
  costing: VariantCosting | null;
  capacity: BuildCapacity | null;
}

export function costVariant(price: number, bom: BomLine[]): VariantCosting | null {
  if (bom.length === 0) return null;

  const materialCost = sumMoney(
    bom.map((line) => line.material.price * line.quantityPerUnit)
  );
  const margin = roundMoney(price - materialCost);
  return {
    materialCost,
    margin,
    marginRate: price > 0 ? margin / price : null,
  };
}

export function unitsFromLine({ material, quantityPerUnit }: BomLine): number {
  return Math.max(0, Math.floor(material.stock / quantityPerUnit));
}

export function calculateCapacity(bom: BomLine[]): BuildCapacity | null {
  let capacity: BuildCapacity | null = null;
  for (const line of bom) {
    const units = unitsFromLine(line);
    if (!capacity || units < capacity.units) {
      const { id, name } = line.material;
      capacity = { units, bottleneck: { id, name } };
    }
  }
  return capacity;
}

export function evaluateVariant(
  variant: Variant,
  bom: BomLine[]
): VariantEconomics {
  return {
    id: variant.id,
    name: variant.name,
    price: variant.price,
    costing: costVariant(variant.price, bom),
    capacity: calculateCapacity(bom),
  };
}
