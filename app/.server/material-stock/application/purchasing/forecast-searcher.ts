import { inject, injectable } from "inversify";
import {
  byUrgency,
  dailyMaterialUse,
  forecastMaterial,
  type MaterialForecast,
} from "../../domain/purchasing/material-forecast";
import { itemsSold } from "../../domain/sales/product-sales";
import { ShopSnapshotLoader, type ShopSnapshot } from "../shop/shop-snapshot-loader";

/** When every material runs out if recent sales continue, most urgent first. */
@injectable()
export class ForecastSearcher {
  constructor(
    @inject(ShopSnapshotLoader)
    private readonly shop: ShopSnapshotLoader
  ) {}

  async search(now: Date): Promise<MaterialForecast[]> {
    return forecastShop(await this.shop.load(), now);
  }
}

export function forecastShop(
  { orders, materials, bills }: ShopSnapshot,
  now: Date
): MaterialForecast[] {
  const use = dailyMaterialUse(itemsSold(orders), bills, now);
  return materials
    .map((material) => forecastMaterial(material, use.get(material.id) ?? 0, now))
    .sort(byUrgency);
}
