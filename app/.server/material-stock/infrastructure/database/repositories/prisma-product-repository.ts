import {
  ProductWithVariantsSchema,
  type ProductWithVariants,
} from "../../../domain/product/product";
import type { ProductRepository } from "../../../domain/product/product-repository";
import { getDb } from "../prisma/client";

export class PrismaProductRepository implements ProductRepository {
  async getProductsWithVariants(): Promise<ProductWithVariants[]> {
    const rows = await getDb().product.findMany({
      include: { Variant: { orderBy: { name: "asc" } } },
      orderBy: { name: "asc" },
    });
    return rows.map(({ Variant, ...product }) =>
      ProductWithVariantsSchema.parse({ ...product, variants: Variant })
    );
  }

  async saveProducts(products: ProductWithVariants[]): Promise<void> {
    const db = getDb();
    for (const { variants, ...product } of products) {
      // One transaction per product: a failure never leaves half a product.
      await db.$transaction([
        db.product.upsert({
          where: { id: product.id },
          create: product,
          update: product,
        }),
        ...variants.map((variant) =>
          db.variant.upsert({
            where: { id: variant.id },
            create: variant,
            update: variant,
          })
        ),
      ]);
    }
  }
}
