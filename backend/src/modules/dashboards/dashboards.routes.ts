import { Router } from "express";
import { dashboardsController } from "./dashboards.controller";
import {
  authenticate,
  requireRole,
} from "../../shared/middleware/auth-guard.middleware";
import { asyncHandler } from "../../shared/utils/async-handler.util";

const router = Router();

router.use(
  authenticate,
  requireRole("ADMIN", "PRESIDENT", "TREASURER", "SECRETARY")
);

router.get("/stats", asyncHandler(dashboardsController.getStats));

export default router;
