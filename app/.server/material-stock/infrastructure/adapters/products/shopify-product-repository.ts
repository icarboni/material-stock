import { env } from "~/config";
import type { Product } from "~/.server/material-stock/domain/product/product";
import type { ShopifyProductRepository } from "~/.server/material-stock/domain/product/shopify-product-repository";

export class ShopifyGraphRepository implements ShopifyProductRepository {
  async getProducts(): Promise<Product[]> {
    const res = await fetch(`${env.SHOPIFY.API_URL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": env.SHOPIFY.ACCESS_TOKEN ?? "",
      },
      body: JSON.stringify({
        query: `
          {
              products(first: 100) {
                  nodes {
                      id
                      title
                      hasVariantsThatRequiresComponents
                  }
              }
          }
        `,
      }),
    });
    return [];
  }
}
