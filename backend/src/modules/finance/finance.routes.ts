import { Router } from "express";
import { financeController } from "./finance.controller";
import {
  createTransactionSchema,
  queryTransactionSchema,
} from "./finance.schema";
import { validateRequest } from "../../shared/middleware/validate.middleware";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

// All finance operations require administrative/financial leadership roles
router.use(authenticate, requireRole("ADMIN", "PRESIDENT", "TREASURER"));

router.get(
  "/transactions",
  validateRequest({ query: queryTransactionSchema }),
  asyncHandler(financeController.listTransactions)
);

router.post(
  "/transactions",
  validateRequest({ body: createTransactionSchema }),
  asyncHandler(financeController.recordTransaction)
);

router.get("/summary", asyncHandler(financeController.getSummary));

router.get("/payments", asyncHandler(financeController.listPayments));

export default router;
