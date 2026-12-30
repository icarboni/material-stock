import type { RawMaterial } from "./raw-material";

export abstract class RawMaterialRepository {
  abstract getRawMaterials(): Promise<RawMaterial[]>;
  abstract createRawMaterial(rawMaterial: RawMaterial): Promise<RawMaterial>;
}
