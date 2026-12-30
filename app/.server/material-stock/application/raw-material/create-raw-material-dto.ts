import { z } from "zod";

const MAX_INTEGER = 2_147_483_647; // PostgreSQL INTEGER

const wholeNumber = (label: string) =>
  z.coerce
    .number({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(0, `${label} cannot be negative.`)
    .max(MAX_INTEGER, `${label} is too large.`);

const blankAs = (fallback: string) => (value: unknown) =>
  value === "" || value === null || value === undefined ? fallback : value;

/** Accepts raw form values and turns them into typed input. */
export const CreateRawMaterialDtoSchema = z.object({
  name: z
    .string({ error: "Enter a name." })
    .trim()
    .min(1, "Enter a name.")
    .max(120, "Use 120 characters or fewer."),
  categoryId: z.string({ error: "Choose a category." }).min(1, "Choose a category."),
  price: z
    .string({ error: "Enter a unit price." })
    .trim()
    .min(1, "Enter a unit price.")
    .transform(Number)
    .pipe(
      z
        .number({ error: "Price must be a number." })
        .min(0, "Price cannot be negative.")
        .max(1_000_000, "Price is too large.")
    ),
  stock: z.preprocess(blankAs("0"), wholeNumber("Stock")),
  reorderPoint: z.preprocess(blankAs("10"), wholeNumber("Reorder point")),
});

export type CreateRawMaterialDto = z.infer<typeof CreateRawMaterialDtoSchema>;
