import { z } from "zod";

export const CreateRawMaterialDtoSchema = z.object({
  name: z.string().min(1),
  price: z.number().min(0),
  categoryId: z.string().min(1),
});

export type CreateRawMaterialDto = z.infer<typeof CreateRawMaterialDtoSchema>;
