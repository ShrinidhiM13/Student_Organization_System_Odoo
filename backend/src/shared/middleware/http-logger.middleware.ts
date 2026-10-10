import { Request, Response, NextFunction } from "express";
import { logger } from "../../config/logger";

export const httpLoggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();
  req.startTime = startTime;

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    const requestId = req.requestId || req.id || "unknown";

    const logData = {
      requestId,
      method: req.method,
      url: req.originalUrl || req.url,
      statusCode,
      durationMs: duration,
      ip: req.ip,
      userAgent: req.get("user-agent") || "unknown",
    };

    const message = `${req.method} ${req.originalUrl || req.url} ${statusCode} - ${duration}ms`;

    if (statusCode >= 500) {
      logger.error(message, logData);
    } else if (statusCode >= 400) {
      logger.warn(message, logData);
    } else {
      logger.info(message, logData);
    }
  });

  next();
};
