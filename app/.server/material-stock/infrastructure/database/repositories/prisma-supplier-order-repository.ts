import {
  SupplierOrderSchema,
  type SupplierOrder,
} from "../../../domain/supplier-order/supplier-order";
import type { SupplierOrderRepository } from "../../../domain/supplier-order/supplier-order-repository";
import { getDb } from "../prisma/client";

export class PrismaSupplierOrderRepository implements SupplierOrderRepository {
  async getSupplierOrders(): Promise<SupplierOrder[]> {
    const rows = await getDb().supplierOrder.findMany();
    return rows.map((row) => SupplierOrderSchema.parse(row));
  }
}
