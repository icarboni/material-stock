import { z } from "zod";

export const CreateCalendarExpenseDtoSchema = z.object({
  amount: z.number(),
  returnIVA: z.number(),
  description: z.string(),
  isPackaging: z.boolean(),
  only24: z.boolean(),
  paid: z.boolean(),
});

export type CreateCalendarExpenseDto = z.infer<typeof CreateCalendarExpenseDtoSchema>;
