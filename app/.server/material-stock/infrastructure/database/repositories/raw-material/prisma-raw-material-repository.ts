import type { RawMaterialRepository } from "~/.server/material-stock/domain/raw-material/raw-material-repository";
import { db } from "../../prisma/client";
import {
  RawMaterialSchema,
  type RawMaterial,
} from "~/.server/material-stock/domain/raw-material/raw-material";
import { injectable } from "inversify";

@injectable()
export class PrismaRawMaterialRepository implements RawMaterialRepository {
  async getRawMaterials(): Promise<RawMaterial[]> {
    const rawMaterials = await db.rawMaterial.findMany();
    const parsedRawMaterial = rawMaterials.map((rawMaterial) =>
      RawMaterialSchema.parse(rawMaterial)
    );
    return parsedRawMaterial;
  }

  async getRawMaterialById(id: string): Promise<RawMaterial> {
    const rawMaterial = await db.rawMaterial.findUnique({
      where: { id },
    });
    if (!rawMaterial) {
      throw new Error(`RawMaterial with id ${id} not found`);
    }
    return RawMaterialSchema.parse(rawMaterial);
  }

  async createRawMaterial(rawMaterial: RawMaterial): Promise<RawMaterial> {
    const createdRawMaterial = await db.rawMaterial.create({
      data: rawMaterial,
    });
    return RawMaterialSchema.parse(createdRawMaterial);
  }

  async updateRawMaterial(rawMaterial: RawMaterial): Promise<RawMaterial> {
    const updatedRawMaterial = await db.rawMaterial.update({
      where: { id: rawMaterial.id },
      data: rawMaterial,
    });
    return RawMaterialSchema.parse(updatedRawMaterial);
  }

  async deleteRawMaterial(id: string): Promise<void> {
    await db.rawMaterial.delete({
      where: { id },
    });
  }

  async rawMaterialExists(id: string): Promise<boolean> {
    const rawMaterial = await db.rawMaterial.findUnique({
      where: { id },
    });
    return !!rawMaterial;
  }
}
