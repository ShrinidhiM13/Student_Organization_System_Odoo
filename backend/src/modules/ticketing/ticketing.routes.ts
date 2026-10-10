import { Router } from "express";
import { ticketingController } from "./ticketing.controller";
import {
  createTicketOrderSchema,
  checkInTicketSchema,
  orderIdParamSchema,
} from "./ticketing.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// Order tickets
router.post(
  "/orders",
  authenticate,
  validateRequest({ body: createTicketOrderSchema }),
  asyncHandler(ticketingController.order)
);

// View authenticated user's tickets
router.get("/my-tickets", authenticate, asyncHandler(ticketingController.getMyTickets));

// View single order details
router.get(
  "/orders/:id",
  authenticate,
  validateRequest({ params: orderIdParamSchema }),
  asyncHandler(ticketingController.getOrderById)
);

// Event staff / volunteer QR check-in
router.post(
  "/checkin",
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "EVENT_MANAGER", "VOLUNTEER"),
  validateRequest({ body: checkInTicketSchema }),
  asyncHandler(ticketingController.checkIn)
);

export default router;
