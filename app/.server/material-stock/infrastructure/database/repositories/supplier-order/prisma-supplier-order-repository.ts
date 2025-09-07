import { db } from "../../prisma/client";
import type { SupplierOrderRepository } from "~/.server/material-stock/domain/supplier-order/supplier-order-repository";
import {
  SupplierOrderSchema,
  type SupplierOrder,
} from "~/.server/material-stock/domain/supplier-order/supplier-order";
import { injectable } from "inversify";

@injectable()
export class PrismaSupplierOrderRepository implements SupplierOrderRepository {
  async getSupplierOrders(): Promise<SupplierOrder[]> {
    const supplierOrders = await db.supplierOrder.findMany();
    const parsedSupplierOrders = supplierOrders.map((order) =>
      SupplierOrderSchema.parse(order)
    );
    return parsedSupplierOrders;
  }

  async getSupplierOrderById(id: string): Promise<SupplierOrder> {
    const supplierOrder = await db.supplierOrder.findUnique({
      where: { id },
    });
    if (!supplierOrder) {
      throw new Error(`SupplierOrder with id ${id} not found`);
    }
    return SupplierOrderSchema.parse(supplierOrder);
  }

  async getSupplierOrderByMaterialId(id: string): Promise<SupplierOrder[]> {
    const supplierOrders = await db.supplierOrder.findMany({
      where: { rawMaterialId: id },
    });
    const parsedSupplierOrders = supplierOrders.map((order) =>
      SupplierOrderSchema.parse(order)
    );
    return parsedSupplierOrders;
  }

  async createSupplierOrder(supplierOrder: SupplierOrder): Promise<SupplierOrder> {
    const createdSupplierOrder = await db.supplierOrder.create({
      data: supplierOrder,
    });
    return SupplierOrderSchema.parse(createdSupplierOrder);
  }

  async updateSupplierOrder(supplierOrder: SupplierOrder): Promise<SupplierOrder> {
    const updatedSupplierOrder = await db.supplierOrder.update({
      where: { id: supplierOrder.id },
      data: supplierOrder,
    });
    return SupplierOrderSchema.parse(updatedSupplierOrder);
  }

  async deleteSupplierOrder(id: string): Promise<void> {
    await db.supplierOrder.delete({
      where: { id },
    });
  }

  async supplierOrderExists(id: string): Promise<boolean> {
    const supplierOrder = await db.supplierOrder.findUnique({
      where: { id },
    });
    return !!supplierOrder;
  }
}