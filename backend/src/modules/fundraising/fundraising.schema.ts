import { z } from "zod";

export const createFundraiserSchema = z.object({
  title: z.string().trim().min(2, "Campaign title is required").max(200),
  description: z.string().trim().min(5, "Campaign description is required"),
  targetAmount: z.number().positive("Target amount must be positive"),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime("End date is required"),
  coverImageUrl: z.string().trim().url().optional().or(z.literal("")),
  status: z.enum(["ACTIVE", "COMPLETED", "CANCELLED"]).default("ACTIVE"),
});

export type CreateFundraiserInput = z.infer<typeof createFundraiserSchema>;

export const updateFundraiserSchema = createFundraiserSchema.partial();

export type UpdateFundraiserInput = z.infer<typeof updateFundraiserSchema>;

export const donateFundraiserSchema = z.object({
  donorName: z.string().trim().min(2, "Donor name is required").max(100),
  donorEmail: z.string().trim().email("Valid donor email is required"),
  amount: z.number().positive("Donation amount must be greater than 0"),
  isAnonymous: z.boolean().default(false),
  message: z.string().trim().max(500).optional(),
  paymentProvider: z
    .enum(["RAZORPAY", "CASH", "BANK_TRANSFER", "MANUAL"])
    .default("MANUAL"),
  transactionRef: z.string().trim().max(100).optional(),
});

export type DonateFundraiserInput = z.infer<typeof donateFundraiserSchema>;

export const fundraiserIdParamSchema = z.object({
  id: z.string().uuid("Invalid campaign ID"),
});
