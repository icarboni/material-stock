import type { SupplierOrder } from "./supplier-order";

export abstract class SupplierOrderRepository {
  abstract getSupplierOrders(): Promise<SupplierOrder[]>;
}
