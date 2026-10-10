import { Router } from "express";
import { expensesController } from "./expenses.controller";
import {
  createExpenseSchema,
  rejectExpenseSchema,
  queryExpenseSchema,
  expenseIdParamSchema,
} from "./expenses.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

router.use(authenticate);

// Submit reimbursement claim
router.post(
  "/",
  validateRequest({ body: createExpenseSchema }),
  asyncHandler(expensesController.submit)
);

// List claims
router.get(
  "/",
  validateRequest({ query: queryExpenseSchema }),
  asyncHandler(expensesController.list)
);

// Get single claim
router.get(
  "/:id",
  validateRequest({ params: expenseIdParamSchema }),
  asyncHandler(expensesController.getById)
);

// Approve claim
router.patch(
  "/:id/approve",
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({ params: expenseIdParamSchema }),
  asyncHandler(expensesController.approve)
);

// Reject claim
router.patch(
  "/:id/reject",
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({
    params: expenseIdParamSchema,
    body: rejectExpenseSchema,
  }),
  asyncHandler(expensesController.reject)
);

// Mark as paid
router.patch(
  "/:id/pay",
  requireRole("ADMIN", "PRESIDENT", "TREASURER"),
  validateRequest({ params: expenseIdParamSchema }),
  asyncHandler(expensesController.pay)
);

export default router;
