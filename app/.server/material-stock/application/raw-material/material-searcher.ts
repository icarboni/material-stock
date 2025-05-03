import { inject, injectable } from "inversify";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import type { RawMaterial } from "../../domain/raw-material/raw-material";


@injectable()
export class RawMaterialSearcher {
  constructor(
    @inject(RawMaterialRepository)
    private readonly materialRepository: RawMaterialRepository
  ) {}

  async search(): Promise<RawMaterial[]> {
    const materials = await this.materialRepository.getRawMaterials();
    return materials;
  }
}
