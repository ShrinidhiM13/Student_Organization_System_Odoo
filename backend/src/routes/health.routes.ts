import { Router, Request, Response } from "express";
import { checkDatabaseHealth } from "../infrastructure/database/prisma.client";
import { sendSuccess, sendError } from "../shared/utils/response.util";
import { HttpStatus } from "../shared/constants/http-status.constants";
import { ErrorCode } from "../shared/constants/error-codes.constants";
import { env } from "../config/env";

const router = Router();

/**
 * @route GET /api/v1/health
 * @desc General health and service metadata endpoint
 */
router.get("/", (_req: Request, res: Response) => {
  return sendSuccess(res, {
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.NODE_ENV,
    version: "1.0.0",
  });
});

/**
 * @route GET /api/v1/health/live
 * @desc Liveness probe: returns 200 if application process is running
 */
router.get("/live", (_req: Request, res: Response) => {
  return sendSuccess(res, {
    status: "alive",
    timestamp: new Date().toISOString(),
  });
});

/**
 * @route GET /api/v1/health/ready
 * @desc Readiness probe: returns 200 if dependencies (database) are operational, 503 otherwise
 */
router.get("/ready", async (req: Request, res: Response) => {
  const dbHealth = await checkDatabaseHealth();
  const requestId = req.requestId || req.id || "unknown";

  if (!dbHealth.healthy) {
    return sendError(
      res,
      ErrorCode.SERVICE_UNAVAILABLE,
      "Service is not ready to accept traffic: database dependency unavailable",
      HttpStatus.SERVICE_UNAVAILABLE,
      undefined,
      requestId
    );
  }

  return sendSuccess(res, {
    status: "ready",
    database: "connected",
    latencyMs: dbHealth.latencyMs,
    timestamp: new Date().toISOString(),
  });
});

export default router;
