import type { Order } from "../order/order";
import type { ProductWithVariants } from "../product/product";
import type { ShopConnection } from "./shop-connection";

export abstract class ShopCatalogGateway {
  abstract fetchProducts(
    connection: ShopConnection
  ): Promise<ProductWithVariants[]>;
}

export abstract class ShopOrderGateway {
  abstract fetchOrders(connection: ShopConnection): Promise<Order[]>;
}
