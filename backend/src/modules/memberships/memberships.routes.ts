import { Router } from "express";
import { membershipsController } from "./memberships.controller";
import {
  createMembershipPlanSchema,
  updateMembershipPlanSchema,
  subscribeMembershipSchema,
  queryMembershipSchema,
  membershipIdParamSchema,
  planIdParamSchema,
  createPaymentOrderSchema,
  verifyPaymentSignatureSchema,
} from "./memberships.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// --- Razorpay Payment & Current User Routes (must precede /:id) ---
router.get("/my", authenticate, asyncHandler(membershipsController.getMyMembership));

router.post(
  "/create-order",
  authenticate,
  validateRequest({ body: createPaymentOrderSchema }),
  asyncHandler(membershipsController.createPaymentOrder)
);

router.post(
  "/verify-payment",
  authenticate,
  validateRequest({ body: verifyPaymentSignatureSchema }),
  asyncHandler(membershipsController.verifyPayment)
);

router.post("/webhook", asyncHandler(membershipsController.handleWebhook));

// --- Plans Routes ---
router.get("/plans", asyncHandler(membershipsController.listPlans));

router.get(
  "/plans/:id",
  validateRequest({ params: planIdParamSchema }),
  asyncHandler(membershipsController.getPlanById)
);

router.post(
  "/plans",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({ body: createMembershipPlanSchema }),
  asyncHandler(membershipsController.createPlan)
);

router.patch(
  "/plans/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({
    params: planIdParamSchema,
    body: updateMembershipPlanSchema,
  }),
  asyncHandler(membershipsController.updatePlan)
);

router.delete(
  "/plans/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT"),
  validateRequest({ params: planIdParamSchema }),
  asyncHandler(membershipsController.deletePlan)
);

// --- Subscription Routes ---
router.post(
  "/subscribe",
  authenticate,
  validateRequest({ body: subscribeMembershipSchema }),
  asyncHandler(membershipsController.subscribe)
);

router.get(
  "/",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER", "SECRETARY"),
  validateRequest({ query: queryMembershipSchema }),
  asyncHandler(membershipsController.listMemberships)
);

router.get(
  "/:id",
  authenticate,
  validateRequest({ params: membershipIdParamSchema }),
  asyncHandler(membershipsController.getMembershipById)
);

router.patch(
  "/:id/renew",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({ params: membershipIdParamSchema }),
  asyncHandler(membershipsController.renew)
);

router.patch(
  "/:id/cancel",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({ params: membershipIdParamSchema }),
  asyncHandler(membershipsController.cancel)
);

export default router;
