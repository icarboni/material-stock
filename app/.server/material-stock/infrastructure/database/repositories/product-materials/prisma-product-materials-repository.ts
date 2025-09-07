import { db } from "../../prisma/client";
import { injectable } from "inversify";
import type { ProductMaterialsRepository } from "~/.server/material-stock/domain/product-materials/product-materials-repository";
import {
  ProductMaterialsSchema,
  type ProductMaterials,
} from "~/.server/material-stock/domain/product-materials/product-materials";

@injectable()
export class PrismaProductMaterialsRepository implements ProductMaterialsRepository {
    async getProductMaterials(): Promise<ProductMaterials[]> {
        const productMaterials = await db.productMaterials.findMany();
        return productMaterials.map((pm) => ProductMaterialsSchema.parse(pm));
    }

    async getProductMaterialByProductId(id: string): Promise<ProductMaterials[]> {
        const productMaterials = await db.productMaterials.findMany({
        where: { variantId: id },
        });
        return productMaterials.map((pm) => ProductMaterialsSchema.parse(pm));
    }

    async getProductMaterialByMaterialId(id: string): Promise<ProductMaterials[]> {
        const productMaterials = await db.productMaterials.findMany({
        where: { rawMaterialId: id },
        });
        return productMaterials.map((pm) => ProductMaterialsSchema.parse(pm));
    }

    async updateProductMaterial(productMaterial: ProductMaterials): Promise<ProductMaterials> {
        const updatedProductMaterial = await db.productMaterials.update({
            where: { id: productMaterial.id },
            data: ProductMaterialsSchema.parse(productMaterial),
        });
        return ProductMaterialsSchema.parse(updatedProductMaterial);
    }

    async deleteProductMaterial(id: string): Promise<void> {
        await db.productMaterials.delete({
            where: { id },
        });
    }

    async productMaterialExists(id: string): Promise<boolean> {
        const productMaterial = await db.productMaterials.findUnique({
            where: { id },
        });
        return !!productMaterial;
    }

}
