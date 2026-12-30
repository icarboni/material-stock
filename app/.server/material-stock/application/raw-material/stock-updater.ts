import { inject, injectable } from "inversify";
import type { RawMaterial } from "../../domain/raw-material/raw-material";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import type { UpdateStockDto } from "./raw-material-dto";

/** Records a stock count. Returns null if the material does not exist. */
@injectable()
export class StockUpdater {
  constructor(
    @inject(RawMaterialRepository)
    private readonly rawMaterials: RawMaterialRepository
  ) {}

  async update(id: string, input: UpdateStockDto): Promise<RawMaterial | null> {
    return this.rawMaterials.updateStockSettings(id, input);
  }
}
