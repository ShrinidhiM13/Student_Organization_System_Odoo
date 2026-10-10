import { z } from "zod";

export const createMembershipPlanSchema = z.object({
  name: z.string().trim().min(2, "Plan name must be at least 2 characters").max(100),
  description: z.string().trim().max(1000).optional(),
  durationMonths: z.number().int().min(1).max(60).default(12),
  price: z.number().min(0, "Price must be non-negative").default(0),
  currency: z.string().trim().max(10).default("INR"),
  isActive: z.boolean().default(true),
  perks: z.string().trim().max(2000).optional(),
});

export type CreateMembershipPlanInput = z.infer<typeof createMembershipPlanSchema>;

export const updateMembershipPlanSchema = createMembershipPlanSchema.partial();

export type UpdateMembershipPlanInput = z.infer<typeof updateMembershipPlanSchema>;

export const subscribeMembershipSchema = z.object({
  memberId: z.string().uuid("Invalid member ID"),
  planId: z.string().uuid("Invalid plan ID"),
  autoRenew: z.boolean().optional().default(false),
  paymentProvider: z.enum(["RAZORPAY", "CASH", "BANK_TRANSFER", "MANUAL"]).optional().default("MANUAL"),
  transactionRef: z.string().trim().max(100).optional(),
});

export type SubscribeMembershipInput = z.infer<typeof subscribeMembershipSchema>;

export const queryMembershipSchema = z.object({
  memberId: z.string().uuid().optional(),
  status: z.enum(["ACTIVE", "PENDING_PAYMENT", "EXPIRED", "CANCELLED"]).optional(),
  page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
  limit: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 20)),
});

export type QueryMembershipInput = z.infer<typeof queryMembershipSchema>;

export const membershipIdParamSchema = z.object({
  id: z.string().uuid("Invalid membership ID"),
});

export const planIdParamSchema = z.object({
  id: z.string().uuid("Invalid plan ID"),
});

export const createPaymentOrderSchema = z.object({
  planId: z.string().uuid("Invalid plan ID"),
  isRenewal: z.boolean().optional().default(false),
});

export type CreatePaymentOrderInput = z.infer<typeof createPaymentOrderSchema>;

export const verifyPaymentSignatureSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  paymentId: z.string().min(1, "Payment ID is required"),
  signature: z.string().min(1, "Signature is required"),
  planId: z.string().uuid("Invalid plan ID"),
  isRenewal: z.boolean().optional().default(false),
});

export type VerifyPaymentSignatureInput = z.infer<typeof verifyPaymentSignatureSchema>;
