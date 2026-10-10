import { Router } from "express";
import { eventsController } from "./events.controller";
import {
  createEventSchema,
  updateEventSchema,
  queryEventSchema,
  eventIdParamSchema,
  createTicketTierSchema,
  updateTicketTierSchema,
  tierParamSchema,
} from "./events.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  optionalAuthenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// List events (public / drafts visible to staff)
router.get(
  "/",
  optionalAuthenticate,
  validateRequest({ query: queryEventSchema }),
  asyncHandler(eventsController.list)
);

// Get single event
router.get(
  "/:id",
  validateRequest({ params: eventIdParamSchema }),
  asyncHandler(eventsController.getById)
);

// Create event
router.post(
  "/",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER"),
  validateRequest({ body: createEventSchema }),
  asyncHandler(eventsController.create)
);

// Update event
router.patch(
  "/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER"),
  validateRequest({
    params: eventIdParamSchema,
    body: updateEventSchema,
  }),
  asyncHandler(eventsController.update)
);

// Delete event
router.delete(
  "/:id",
  authenticate,
  requireRole("ADMIN", "PRESIDENT"),
  validateRequest({ params: eventIdParamSchema }),
  asyncHandler(eventsController.delete)
);

// Add ticket tier to event
router.post(
  "/:id/tiers",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER"),
  validateRequest({
    params: eventIdParamSchema,
    body: createTicketTierSchema,
  }),
  asyncHandler(eventsController.addTier)
);

// Update ticket tier
router.patch(
  "/:id/tiers/:tierId",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER"),
  validateRequest({
    params: tierParamSchema,
    body: updateTicketTierSchema,
  }),
  asyncHandler(eventsController.updateTier)
);

// Delete ticket tier
router.delete(
  "/:id/tiers/:tierId",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER"),
  validateRequest({ params: tierParamSchema }),
  asyncHandler(eventsController.deleteTier)
);

export default router;
