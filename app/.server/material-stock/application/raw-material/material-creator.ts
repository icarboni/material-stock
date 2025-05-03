import { inject, injectable } from "inversify";
import { RawMaterialRepository } from "../../domain/raw-material/raw-material-repository";
import {
  RawMaterialSchema,
  type RawMaterial,
} from "../../domain/raw-material/raw-material";
import type { CreateRawMaterialDto } from "~/_shared/materials/dtos/create-raw-material-dto";

@injectable()
export class RawMaterialCreator {
  constructor(
    @inject(RawMaterialRepository)
    private readonly materialRepository: RawMaterialRepository
  ) {}

  async execute(
    createRawMaterialDto: CreateRawMaterialDto
  ): Promise<RawMaterial> {
    const rawMaterial = RawMaterialSchema.parse({
      ...createRawMaterialDto,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const materials = await this.materialRepository.createRawMaterial(
      rawMaterial
    );
    return materials;
  }
}
