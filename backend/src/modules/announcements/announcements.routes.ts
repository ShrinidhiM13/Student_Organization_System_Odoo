import { Router } from "express";
import { announcementsController } from "./announcements.controller";
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
  announcementIdParamSchema,
} from "./announcements.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  optionalAuthenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// List announcements (open to all; role-filtered if logged in)
router.get("/", optionalAuthenticate, asyncHandler(announcementsController.list));

// Get single announcement
router.get(
  "/:id",
  validateRequest({ params: announcementIdParamSchema }),
  asyncHandler(announcementsController.getById)
);

// Create announcement
router.post(
  "/",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "SECRETARY"),
  validateRequest({ body: createAnnouncementSchema }),
  asyncHandler(announcementsController.create)
);

// Update announcement
router.patch(
  "/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "SECRETARY"),
  validateRequest({
    params: announcementIdParamSchema,
    body: updateAnnouncementSchema,
  }),
  asyncHandler(announcementsController.update)
);

// Delete announcement
router.delete(
  "/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT"),
  validateRequest({ params: announcementIdParamSchema }),
  asyncHandler(announcementsController.delete)
);

export default router;
