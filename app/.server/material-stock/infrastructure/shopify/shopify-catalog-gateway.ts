import { z } from "zod";
import type { ProductWithVariants } from "../../domain/product/product";
import type { ShopConnection } from "../../domain/shop/shop-connection";
import type { ShopCatalogGateway } from "../../domain/shop/shop-gateways";
import { fetchAllPages, PageInfoSchema } from "./paginate";
import { createShopifyQuery, type ShopifyQuery } from "./shopify-client";

const PRODUCTS_QUERY = `#graphql
  query Products($after: String) {
    products(first: 25, after: $after) {
      nodes {
        id
        title
        createdAt
        updatedAt
        variants(first: 30) {
          nodes { id title price createdAt updatedAt }
          pageInfo { hasNextPage }
        }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

const ProductNodeSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  variants: z.object({
    nodes: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        price: z.coerce.number(),
        createdAt: z.coerce.date(),
        updatedAt: z.coerce.date(),
      })
    ),
    pageInfo: z.object({ hasNextPage: z.boolean() }),
  }),
});

const ResponseSchema = z.object({
  products: z.object({
    nodes: z.array(ProductNodeSchema),
    pageInfo: PageInfoSchema,
  }),
});

/** Shopify's name for the only variant of a product that has no options. */
const SINGLE_VARIANT_TITLE = "Default Title";

export class ShopifyCatalogGateway implements ShopCatalogGateway {
  constructor(
    private readonly connect: (
      connection: ShopConnection
    ) => ShopifyQuery = createShopifyQuery
  ) {}

  async fetchProducts(
    connection: ShopConnection
  ): Promise<ProductWithVariants[]> {
    const query = this.connect(connection);
    const nodes = await fetchAllPages(async (after) => {
      const data = await query(PRODUCTS_QUERY, { after });
      return ResponseSchema.parse(data).products;
    });
    return nodes.map(toProduct);
  }
}

function toProduct(node: z.infer<typeof ProductNodeSchema>): ProductWithVariants {
  if (node.variants.pageInfo.hasNextPage) {
    console.warn(`Product ${node.id} has more variants than were imported.`);
  }
  return {
    id: node.id,
    name: node.title,
    createdAt: node.createdAt,
    updatedAt: node.updatedAt,
    variants: node.variants.nodes.map(({ title, ...variant }) => ({
      ...variant,
      name: title === SINGLE_VARIANT_TITLE ? "Standard" : title,
      productId: node.id,
    })),
  };
}
