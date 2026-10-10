import { z } from "zod";

export const createTransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.enum([
    "MEMBERSHIP",
    "TICKET",
    "MERCHANDISE",
    "DONATION",
    "EVENT_EXPENSE",
    "OPERATIONAL",
    "OTHER",
  ]),
  amount: z.number().positive("Amount must be greater than 0"),
  description: z.string().trim().min(2, "Description is required").max(255),
  referenceType: z
    .enum(["TICKET_ORDER", "MEMBERSHIP", "MERCHANDISE_ORDER", "DONATION", "EXPENSE", "MANUAL"])
    .optional()
    .default("MANUAL"),
  referenceId: z.string().trim().max(100).optional(),
  date: z.string().datetime().optional(),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;

export const queryTransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  category: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
  limit: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 20)),
});

export type QueryTransactionInput = z.infer<typeof queryTransactionSchema>;

export const transactionIdParamSchema = z.object({
  id: z.string().uuid("Invalid transaction ID"),
});
