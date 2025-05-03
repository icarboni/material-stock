import type { RawMaterial } from "./raw-material";

export abstract class RawMaterialRepository {
  abstract getRawMaterials(): Promise<RawMaterial[]>;
  abstract getRawMaterialById(id: string): Promise<RawMaterial>;
  abstract createRawMaterial(rawmaterial: RawMaterial): Promise<RawMaterial>;
  abstract updateRawMaterial(rawmaterial: RawMaterial): Promise<RawMaterial>;
  abstract deleteRawMaterial(id: string): Promise<void>;
  abstract rawMaterialExists(id: string): Promise<boolean>;
}
