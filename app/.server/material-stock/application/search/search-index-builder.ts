import { inject, injectable } from "inversify";
import { ShopSnapshotLoader } from "../shop/shop-snapshot-loader";

export interface SearchEntry {
  kind: "product" | "material" | "order";
  id: string;
  title: string;
  detail: string;
}

/** Older orders can still be found on the orders page. */
const ORDERS_INCLUDED = 200;

/** Everything quick search can jump to. */
@injectable()
export class SearchIndexBuilder {
  constructor(
    @inject(ShopSnapshotLoader)
    private readonly shop: ShopSnapshotLoader
  ) {}

  async build(): Promise<SearchEntry[]> {
    const { products, materials, orders } = await this.shop.load();
    return [
      ...products.map(({ id, name, variants }) => ({
        kind: "product" as const,
        id,
        title: name,
        detail: variants.map((variant) => variant.name).join(", "),
      })),
      ...materials.map(({ id, name, stock }) => ({
        kind: "material" as const,
        id,
        title: name,
        detail: `${stock} in stock`,
      })),
      ...orders.slice(0, ORDERS_INCLUDED).map(({ id, orderNumber, customer }) => ({
        kind: "order" as const,
        id,
        title: orderNumber,
        detail: customer?.displayName ?? "Guest",
      })),
    ];
  }
}
