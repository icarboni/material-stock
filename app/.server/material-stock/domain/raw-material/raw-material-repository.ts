import type { RawMaterial, StockSettings } from "./raw-material";

export abstract class RawMaterialRepository {
  abstract getRawMaterials(): Promise<RawMaterial[]>;
  abstract createRawMaterial(rawMaterial: RawMaterial): Promise<RawMaterial>;
  /** Returns the updated material, or null if it does not exist. */
  abstract updateStockSettings(
    id: string,
    settings: StockSettings
  ): Promise<RawMaterial | null>;
}
