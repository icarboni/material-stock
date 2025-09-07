import { z } from 'zod';

export const SupplierOrderSchema = z.object({
    id: z.string().uuid(),
    supplierName: z.string(),
    rawMaterialId: z.string().uuid(),
    quantity: z.number().min(1),
    price: z.number().min(0),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export type SupplierOrder = z.infer<typeof SupplierOrderSchema>;
export const SupplierOrdersArraySchema = z.array(SupplierOrderSchema);
export type SupplierOrdersArray = z.infer<typeof SupplierOrdersArraySchema>;