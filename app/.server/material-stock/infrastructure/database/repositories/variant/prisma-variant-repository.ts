import type { VariantRepository } from "~/.server/material-stock/domain/variant/variant-repository";
import { db } from "../../prisma/client";
import { VariantSchema, type Variant } from "~/.server/material-stock/domain/variant/variant";
import { injectable } from "inversify";

@injectable()
export class PrismaVariantRepository implements VariantRepository {
  async getVariants(): Promise<Variant[]> {
    const variants = await db.variant.findMany();
    const parsedVariants = variants.map((variant) => VariantSchema.parse(variant));
    return parsedVariants;
  }

  async getVariantById(id: string): Promise<Variant> {
    const variant = await db.variant.findUnique({
      where: { id },
    });
    if (!variant) {
      throw new Error(`Variant with id ${id} not found`);
    }
    return VariantSchema.parse(variant);
  }


  async getVariantsByProductId(productId: string): Promise<Variant[]> {
    const variants = await db.variant.findMany({
      where: { productId },
    });
    return variants.map((variant) => VariantSchema.parse(variant));
  }

  async createVariant(variant: Variant): Promise<Variant> {
    const createdVariant = await db.variant.create({
      data: variant,
    });
    return VariantSchema.parse(createdVariant);
  }

  async updateVariant(variant: Variant): Promise<Variant> {
    const updatedVariant = await db.variant.update({
      where: { id: variant.id },
      data: variant,
    });
    return VariantSchema.parse(updatedVariant);
  }

  async deleteVariant(id: string): Promise<void> {
    await db.variant.delete({
      where: { id },
    });
  }

  async variantExists(id: string): Promise<boolean> {
    const variant = await db.variant.findUnique({
      where: { id },
    });
    return !!variant;
  }
}