import { z } from "zod";

export const createExpenseSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  description: z.string().trim().min(5, "Description is required").max(2000),
  category: z
    .enum(["EVENT", "TRAVEL", "SUPPLIES", "FOOD", "MARKETING", "OTHER"])
    .default("EVENT"),
  amount: z.number().positive("Amount must be positive"),
  receiptUrl: z.string().trim().url().optional().or(z.literal("")),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export const rejectExpenseSchema = z.object({
  reason: z.string().trim().min(2, "Rejection reason is required").max(500),
});

export type RejectExpenseInput = z.infer<typeof rejectExpenseSchema>;

export const queryExpenseSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "PAID"]).optional(),
  category: z.string().optional(),
  page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
  limit: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 20)),
});

export type QueryExpenseInput = z.infer<typeof queryExpenseSchema>;

export const expenseIdParamSchema = z.object({
  id: z.string().uuid("Invalid expense ID"),
});
