import { z } from "zod";

export const SupplierOrderSchema = z.object({
  id: z.string(),
  supplierName: z.string(),
  rawMaterialId: z.string(),
  quantity: z.number(),
  /** Price of one unit. */
  price: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type SupplierOrder = z.infer<typeof SupplierOrderSchema>;

/** The supplier each material was most recently bought from. */
export function latestSupplierByMaterial(
  orders: SupplierOrder[]
): Map<string, string> {
  const latest = new Map<string, SupplierOrder>();
  for (const order of orders) {
    const current = latest.get(order.rawMaterialId);
    if (!current || order.createdAt > current.createdAt) {
      latest.set(order.rawMaterialId, order);
    }
  }
  return new Map([...latest].map(([id, order]) => [id, order.supplierName]));
}
