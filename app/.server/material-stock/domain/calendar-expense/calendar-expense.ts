import { z } from "zod";

export const CalendarExpenseSchema = z.object({
  id: z.string().uuid(),
  amount: z.number(),
  returnIVA: z.number(),
  description: z.string(),
  isPackaging: z.boolean(),
  only24: z.boolean(),
  paid: z.boolean(),
});

export type CalendarExpense = z.infer<typeof CalendarExpenseSchema>;

export const CalendarsExpenseArraySchema = z.array(CalendarExpenseSchema);
export type CalendarsExpenseArray = z.infer<typeof CalendarsExpenseArraySchema>;

