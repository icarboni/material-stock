import {
  ProductMaterialsSchema,
  type ProductMaterials,
} from "../../../domain/product-materials/product-materials";
import type { ProductMaterialsRepository } from "../../../domain/product-materials/product-materials-repository";
import { getDb } from "../prisma/client";

export class PrismaProductMaterialsRepository
  implements ProductMaterialsRepository
{
  async getProductMaterials(): Promise<ProductMaterials[]> {
    const rows = await getDb().productMaterials.findMany({
      orderBy: { createdAt: "asc" },
    });
    return rows.map((row) => ProductMaterialsSchema.parse(row));
  }
}
