import {
  RawMaterialSchema,
  type RawMaterial,
} from "../../../domain/raw-material/raw-material";
import type { RawMaterialRepository } from "../../../domain/raw-material/raw-material-repository";
import { getDb } from "../prisma/client";

export class PrismaRawMaterialRepository implements RawMaterialRepository {
  async getRawMaterials(): Promise<RawMaterial[]> {
    const rows = await getDb().rawMaterial.findMany({ orderBy: { name: "asc" } });
    return rows.map((row) => RawMaterialSchema.parse(row));
  }

  async createRawMaterial(rawMaterial: RawMaterial): Promise<RawMaterial> {
    const row = await getDb().rawMaterial.create({ data: rawMaterial });
    return RawMaterialSchema.parse(row);
  }
}
