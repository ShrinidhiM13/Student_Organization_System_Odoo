import { z } from "zod";

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  content: z.string().trim().min(5, "Content is required"),
  targetRole: z.string().trim().optional(),
  isPinned: z.boolean().default(false),
  expiresAt: z.string().datetime().optional(),
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

export const updateAnnouncementSchema = createAnnouncementSchema.partial();

export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;

export const announcementIdParamSchema = z.object({
  id: z.string().uuid("Invalid announcement ID"),
});
