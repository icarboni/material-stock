import { inject, injectable } from "inversify";
import {
  RawMaterialSchema,
  type RawMaterial,
} from "../../domain/raw-material/raw-material";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import type { CreateRawMaterialDto } from "./create-raw-material-dto";

@injectable()
export class RawMaterialCreator {
  constructor(
    @inject(RawMaterialRepository)
    private readonly rawMaterials: RawMaterialRepository
  ) {}

  async create(input: CreateRawMaterialDto): Promise<RawMaterial> {
    const now = new Date();
    return this.rawMaterials.createRawMaterial(
      RawMaterialSchema.parse({
        ...input,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      })
    );
  }
}
