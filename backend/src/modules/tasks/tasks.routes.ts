import { Router } from "express";
import { tasksController } from "./tasks.controller";
import {
  createTaskSchema,
  updateTaskSchema,
  queryTaskSchema,
  taskIdParamSchema,
} from "./tasks.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

router.use(authenticate);

// List tasks
router.get(
  "/",
  validateRequest({ query: queryTaskSchema }),
  asyncHandler(tasksController.list)
);

// Get single task
router.get(
  "/:id",
  validateRequest({ params: taskIdParamSchema }),
  asyncHandler(tasksController.getById)
);

// Create task
router.post(
  "/",
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER"),
  validateRequest({ body: createTaskSchema }),
  asyncHandler(tasksController.create)
);

// Update task
router.patch(
  "/:id",
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER", "VOLUNTEER"),
  validateRequest({
    params: taskIdParamSchema,
    body: updateTaskSchema,
  }),
  asyncHandler(tasksController.update)
);

// Delete task
router.delete(
  "/:id",
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER"),
  validateRequest({ params: taskIdParamSchema }),
  asyncHandler(tasksController.delete)
);

export default router;
