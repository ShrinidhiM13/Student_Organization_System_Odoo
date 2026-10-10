import { Router } from "express";
import { membersController } from "./members.controller";
import {
  createMemberSchema,
  updateMemberSchema,
  queryMemberSchema,
  memberIdParamSchema,
} from "./members.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// Get authenticated user's own member profile
router.get("/me", authenticate, asyncHandler(membersController.getMe));

// List members with filters & pagination
router.get(
  "/",
  authenticate,
  validateRequest({ query: queryMemberSchema }),
  asyncHandler(membersController.list)
);

// Get single member details
router.get(
  "/:id",
  authenticate,
  validateRequest({ params: memberIdParamSchema }),
  asyncHandler(membersController.getById)
);

// Create member
router.post(
  "/",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "SECRETARY"),
  validateRequest({ body: createMemberSchema }),
  asyncHandler(membersController.create)
);

// Update member
router.patch(
  "/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "SECRETARY"),
  validateRequest({
    params: memberIdParamSchema,
    body: updateMemberSchema,
  }),
  asyncHandler(membersController.update)
);

// Delete member
router.delete(
  "/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT"),
  validateRequest({ params: memberIdParamSchema }),
  asyncHandler(membersController.delete)
);

export default router;
