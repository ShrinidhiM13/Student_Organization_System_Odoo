import { Router } from "express";
import { fundraisingController } from "./fundraising.controller";
import {
  createFundraiserSchema,
  updateFundraiserSchema,
  donateFundraiserSchema,
  fundraiserIdParamSchema,
} from "./fundraising.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  optionalAuthenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// Public: List active campaigns
router.get("/", asyncHandler(fundraisingController.list));
router.get("/campaigns", asyncHandler(fundraisingController.list));

// Public: Get campaign details
router.get(
  "/campaigns/:id",
  validateRequest({ params: fundraiserIdParamSchema }),
  asyncHandler(fundraisingController.getById)
);

// Create campaign
router.post(
  "/campaigns",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({ body: createFundraiserSchema }),
  asyncHandler(fundraisingController.create)
);

// Update campaign
router.patch(
  "/campaigns/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({
    params: fundraiserIdParamSchema,
    body: updateFundraiserSchema,
  }),
  asyncHandler(fundraisingController.update)
);

// Donate to campaign (open to all; user context captured if logged in)
router.post(
  "/campaigns/:id/donate",
  optionalAuthenticate,
  validateRequest({
    params: fundraiserIdParamSchema,
    body: donateFundraiserSchema,
  }),
  asyncHandler(fundraisingController.donate)
);

export default router;
