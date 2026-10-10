import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Task title is required").max(200),
  description: z.string().trim().max(2000).optional(),
  eventId: z.string().uuid("Invalid event ID").optional(),
  fundraiserId: z.string().uuid("Invalid fundraiser ID").optional(),
  assignedToUserId: z.string().uuid("Invalid assignee user ID").optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.string().datetime().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  eventId: z.string().uuid().optional().nullable(),
  fundraiserId: z.string().uuid().optional().nullable(),
  assignedToUserId: z.string().uuid().optional().nullable(),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  dueDate: z.string().datetime().optional().nullable(),
});

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const queryTaskSchema = z.object({
  eventId: z.string().uuid().optional(),
  fundraiserId: z.string().uuid().optional(),
  assignedToUserId: z.string().uuid().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
  limit: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 20)),
});

export type QueryTaskInput = z.infer<typeof queryTaskSchema>;

export const taskIdParamSchema = z.object({
  id: z.string().uuid("Invalid task ID"),
});
