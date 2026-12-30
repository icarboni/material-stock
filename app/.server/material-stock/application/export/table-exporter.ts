import { inject, injectable } from "inversify";
import { OrderSearcher } from "../order/order-searcher";
import { SalesAnalyst, type PeriodDays } from "../analytics/sales-analyst";
import { PurchasingSearcher } from "../purchasing/purchasing-searcher";
import { toCsv } from "./csv";

export const EXPORTS = ["orders", "sales", "reorder"] as const;
export type ExportName = (typeof EXPORTS)[number];

export function parseExportName(value: string | undefined): ExportName | null {
  return EXPORTS.find((name) => name === value) ?? null;
}

@injectable()
export class TableExporter {
  constructor(
    @inject(OrderSearcher)
    private readonly orders: OrderSearcher,
    @inject(SalesAnalyst)
    private readonly sales: SalesAnalyst,
    @inject(PurchasingSearcher)
    private readonly purchasing: PurchasingSearcher
  ) {}

  async export(
    name: ExportName,
    options: { period: PeriodDays; now: Date }
  ): Promise<string> {
    switch (name) {
      case "orders":
        return this.exportOrders();
      case "sales":
        return this.exportSales(options.period, options.now);
      case "reorder":
        return this.exportReorderList(options.now);
    }
  }

  /** One row per product in each order. */
  private async exportOrders(): Promise<string> {
    const orders = await this.orders.search();
    return toCsv(
      ["Order", "Date", "Status", "Customer", "Product", "Variant", "Quantity", "Unit price", "Shipping", "Order total"],
      orders.flatMap((order) =>
        (order.items.length > 0 ? order.items : [null]).map((item) => [
          order.orderNumber,
          order.createdAt,
          order.cancelledAt ? "Cancelled" : "Sold",
          order.customer?.displayName ?? "Guest",
          item?.productName ?? null,
          item?.variantName ?? null,
          item?.quantity ?? null,
          item?.unitPrice ?? null,
          order.shippingPrice,
          order.totalPrice,
        ])
      )
    );
  }

  private async exportSales(period: PeriodDays, now: Date): Promise<string> {
    const { variants } = await this.sales.analyse(period, now);
    return toCsv(
      ["Product", "Variant", "Units", "Revenue", "Profit after materials"],
      [...variants]
        .sort((a, b) => b.units - a.units)
        .map(({ productName, variantName, units, revenue, profit }) => [
          productName,
          variantName,
          units,
          revenue,
          profit,
        ])
    );
  }

  private async exportReorderList(now: Date): Promise<string> {
    const { reorder } = await this.purchasing.search(now);
    return toCsv(
      ["Supplier", "Material", "In stock", "Order by", "Quantity to buy", "Estimated cost"],
      reorder.flatMap(({ supplier, lines }) =>
        lines.map((line) => [
          supplier ?? "Unknown",
          line.name,
          line.stock,
          line.reorderBy,
          line.suggestedPurchase,
          line.purchaseCost,
        ])
      )
    );
  }
}
