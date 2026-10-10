import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(2, "Event title is required").max(200),
  description: z.string().trim().min(5, "Description must be at least 5 characters"),
  category: z
    .enum(["WORKSHOP", "SEMINAR", "SOCIAL", "COMPETITION", "GENERAL"])
    .default("GENERAL"),
  venue: z.string().trim().max(200).optional(),
  address: z.string().trim().max(300).optional(),
  isOnline: z.boolean().default(false),
  meetingUrl: z.string().trim().url().optional().or(z.literal("")),
  startTime: z.string().datetime("Valid ISO start time required"),
  endTime: z.string().datetime("Valid ISO end time required"),
  capacity: z.number().int().min(1, "Capacity must be at least 1").default(100),
  coverImageUrl: z.string().trim().url().optional().or(z.literal("")),
  registrationDeadline: z.string().datetime().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).default("DRAFT"),
}).refine((data) => new Date(data.endTime) > new Date(data.startTime), {
  message: "End time must be after start time",
  path: ["endTime"],
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().min(5).optional(),
  category: z
    .enum(["WORKSHOP", "SEMINAR", "SOCIAL", "COMPETITION", "GENERAL"])
    .optional(),
  venue: z.string().trim().max(200).optional(),
  address: z.string().trim().max(300).optional(),
  isOnline: z.boolean().optional(),
  meetingUrl: z.string().trim().url().optional().or(z.literal("")),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  capacity: z.number().int().min(1).optional(),
  coverImageUrl: z.string().trim().url().optional().or(z.literal("")),
  registrationDeadline: z.string().datetime().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).optional(),
});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const queryEventSchema = z.object({
  search: z.string().optional(),
  category: z.enum(["WORKSHOP", "SEMINAR", "SOCIAL", "COMPETITION", "GENERAL"]).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).optional(),
  upcomingOnly: z.string().optional().transform((v) => v === "true"),
  page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
  limit: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 20)),
});

export type QueryEventInput = z.infer<typeof queryEventSchema>;

export const createTicketTierSchema = z.object({
  name: z.string().trim().min(1, "Tier name is required").max(100),
  description: z.string().trim().max(500).optional(),
  price: z.number().min(0, "Price must be non-negative").default(0),
  memberPrice: z.number().min(0, "Member price must be non-negative").optional(),
  capacity: z.number().int().min(1, "Capacity must be at least 1").default(50),
  maxPerUser: z.number().int().min(1).max(20).default(5),
  salesStart: z.string().datetime().optional(),
  salesEnd: z.string().datetime().optional(),
});

export type CreateTicketTierInput = z.infer<typeof createTicketTierSchema>;

export const updateTicketTierSchema = createTicketTierSchema.partial();

export type UpdateTicketTierInput = z.infer<typeof updateTicketTierSchema>;

export const eventIdParamSchema = z.object({
  id: z.string().uuid("Invalid event ID"),
});

export const tierParamSchema = z.object({
  id: z.string().uuid("Invalid event ID"),
  tierId: z.string().uuid("Invalid tier ID"),
});
