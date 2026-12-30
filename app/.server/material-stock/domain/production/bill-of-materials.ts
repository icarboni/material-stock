import type { ProductMaterials } from "../product-materials/product-materials";
import type { RawMaterial } from "../raw-material/raw-material";

export interface BomLine {
  material: RawMaterial;
  quantityPerUnit: number;
}

/**
 * Resolves the bill of materials of every variant. A material listed twice for
 * the same variant is merged, because both lines draw on the same stock.
 */
export function buildBillsOfMaterials(
  productMaterials: ProductMaterials[],
  materials: RawMaterial[]
): Map<string, BomLine[]> {
  const materialById = new Map(materials.map((m) => [m.id, m]));
  const bills = new Map<string, BomLine[]>();

  for (const { variantId, rawMaterialId, quantity } of productMaterials) {
    if (quantity <= 0) continue;
    const material = materialById.get(rawMaterialId);
    if (!material) {
      throw new Error(`Bill of materials uses unknown material ${rawMaterialId}`);
    }

    const lines = bills.get(variantId) ?? [];
    const existing = lines.find((line) => line.material.id === rawMaterialId);
    if (existing) existing.quantityPerUnit += quantity;
    else lines.push({ material, quantityPerUnit: quantity });
    bills.set(variantId, lines);
  }

  return bills;
}
