import type { SupplierOrder } from "@prisma/client";

export interface SupplierOrderRepository {
    getSupplierOrders(): Promise<SupplierOrder[]>;
    getSupplierOrderById(id: string): Promise<SupplierOrder | null>;
    getSupplierOrderByMaterialId(id: string): Promise<SupplierOrder[]>;
    createSupplierOrder(supplierOrder: SupplierOrder): Promise<SupplierOrder>;
    updateSupplierOrder(supplierOrder: SupplierOrder): Promise<SupplierOrder>;
    deleteSupplierOrder(id: string): Promise<void>;
    supplierOrderExists(id: string): Promise<boolean>;
}