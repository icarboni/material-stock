import { inject, injectable } from "inversify";
import { OrderRepository } from "../../domain/order/order-repository";
import { trailingRanges } from "../../domain/sales/date-range";
import { itemsSold } from "../../domain/sales/product-sales";
import type { ProductionDemand } from "./production-planner";

const RECENT_DAYS = 30;

/** Units of each variant sold in the last 30 days, as a plan for the next 30. */
@injectable()
export class RecentDemandSearcher {
  constructor(
    @inject(OrderRepository)
    private readonly orders: OrderRepository
  ) {}

  async search(now: Date): Promise<ProductionDemand> {
    const { current } = trailingRanges(now, RECENT_DAYS);
    const demand: ProductionDemand = new Map();
    for (const { variantId, quantity } of itemsSold(await this.orders.getOrders(), current)) {
      if (variantId) demand.set(variantId, (demand.get(variantId) ?? 0) + quantity);
    }
    return demand;
  }
}
