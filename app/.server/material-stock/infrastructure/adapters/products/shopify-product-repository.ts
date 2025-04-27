import {
  ProductsArraySchema,
  type ProductsArray,
} from "~/.server/material-stock/domain/product/product";
import type { ShopifyProductRepository } from "~/.server/material-stock/domain/product/shopify-product-repository";
import shopify from "~/.server/shopify.config";
import type { Session } from "@shopify/shopify-api";

export class ShopifyGraphRepository implements ShopifyProductRepository {
  async getProducts(session: Session): Promise<ProductsArray> {
    // const res = await fetch(`${env.SHOPIFY.API_URL}`, {
    //   method: "POST",
    //   headers: {
    //     "Content-Type": "application/json",
    //     "X-Shopify-Access-Token": env.SHOPIFY.ACCESS_TOKEN ?? "",
    //   },
    //   body: JSON.stringify({
    //     query: `
    //       {
    //           products(first: 100) {
    //               nodes {
    //                   id
    //                   title
    //                   hasVariantsThatRequiresComponents
    //               }
    //           }
    //       }
    //     `,
    //   }),
    // });
    // return [];

    const res = await shopify.rest.Variant.all({
      session,
      nodes: { hasVariantsThatRequiresComponents: true },
    });
    const products = await res.data;
    console.log("products", products);
    const mappedProducts = products.map((product) => ({
      id: product.id,
      name: product.title,
      price: product.price,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
    }));
    return ProductsArraySchema.parse(mappedProducts);
  }
}
