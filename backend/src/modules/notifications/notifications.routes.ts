import { Router } from "express";
import { notificationsController } from "./notifications.controller";
import { notificationIdParamSchema } from "./notifications.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import { authenticate } from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

router.use(authenticate);

// Get current user's notifications & unread count
router.get("/", asyncHandler(notificationsController.list));

// Mark single notification as read
router.patch(
  "/:id/read",
  validateRequest({ params: notificationIdParamSchema }),
  asyncHandler(notificationsController.markAsRead)
);

// Mark all as read
router.patch("/read-all", asyncHandler(notificationsController.markAllAsRead));

export default router;
