import {
  RawMaterialSchema,
  type RawMaterial,
  type StockSettings,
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

  async updateStockSettings(
    id: string,
    { stock, reorderPoint, leadTimeDays }: StockSettings
  ): Promise<RawMaterial | null> {
    const [row] = await getDb().rawMaterial.updateManyAndReturn({
      where: { id },
      data: { stock, reorderPoint, leadTimeDays },
    });
    return row ? RawMaterialSchema.parse(row) : null;
  }
}
