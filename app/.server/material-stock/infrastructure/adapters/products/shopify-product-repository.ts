import {
  ProductsArraySchema,
  type ProductsArray,
} from "~/.server/material-stock/domain/product/product";
import type { ShopifyProductRepository } from "~/.server/material-stock/domain/product/shopify-product-repository";
import shopify from "~/.server/shopify.config";
import type { Session } from "@shopify/shopify-api";

export class ShopifyGraphRepository implements ShopifyProductRepository {
  async getProducts(session: Session): Promise<ProductsArray> {
    const client = new shopify.clients.Graphql({ session });

    const query = `
      query GetProductsAndVariants {
        products(first: 100) {
          nodes {
            id
            title
            variants(first: 10) {
              nodes {
                id
                displayName
                price
                createdAt
                updatedAt
              }
            }
          }
        }
      }
    `;

    // const { body } = await client.query<{
    //   data: {
    //     products: {
    //       nodes: {
    //         id: string;
    //         title: string;
    //         variants: {
    //           nodes: {
    //             id: string;
    //             displayName: string;
    //             price: string;
    //             createdAt: string;
    //             updatedAt: string;
    //           }[];
    //         };
    //       }[];
    //     };
    //   };
    // }>({
    //   data: { query },
    // });

    // const products = body.data.products.nodes;

    const response = await client.request(query);

    const products = response.data.products.nodes;

    const variants = products.flatMap((product: any) =>
      product.variants.nodes.map((variant: any) => ({
        id: variant.id,
        name: variant.displayName,
        price: parseFloat(variant.price),
        createdAt: variant.createdAt,
        updatedAt: variant.updatedAt,
      }))
    );

    return ProductsArraySchema.parse(variants);
  }
}
