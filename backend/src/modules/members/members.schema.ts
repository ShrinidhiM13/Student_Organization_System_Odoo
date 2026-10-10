import { z } from "zod";

export const createMemberSchema = z.object({
  userId: z.string().uuid().optional(),
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(30).optional(),
  studentId: z.string().trim().max(50).optional(),
  department: z.string().trim().max(100).optional(),
  yearOfStudy: z.number().int().min(1).max(8).optional(),
  emergencyContact: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export type CreateMemberInput = z.infer<typeof createMemberSchema>;

export const updateMemberSchema = createMemberSchema.partial().extend({
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "GRADUATED"]).optional(),
});

export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;

export const queryMemberSchema = z.object({
  search: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "GRADUATED"]).optional(),
  department: z.string().optional(),
  page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
  limit: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 20)),
});

export type QueryMemberInput = z.infer<typeof queryMemberSchema>;

export const memberIdParamSchema = z.object({
  id: z.string().uuid("Invalid member ID format"),
});

