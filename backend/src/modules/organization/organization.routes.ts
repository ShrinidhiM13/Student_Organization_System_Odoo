import { Router } from "express";
import { organizationController } from "./organization.controller";
import { updateOrganizationProfileSchema } from "./organization.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// Public: View organization profile
router.get("/", asyncHandler(organizationController.getProfile));

// Admin / President: Update organization profile
router.put(
  "/",
  authenticate,
  requireRole("ADMIN", "PRESIDENT"),
  validateRequest({ body: updateOrganizationProfileSchema }),
  asyncHandler(organizationController.updateProfile)
);

router.patch(
  "/",
  authenticate,
  requireRole("ADMIN", "PRESIDENT"),
  validateRequest({ body: updateOrganizationProfileSchema }),
  asyncHandler(organizationController.updateProfile)
);

export default router;
