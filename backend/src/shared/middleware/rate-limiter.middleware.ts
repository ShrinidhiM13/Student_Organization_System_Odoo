import rateLimit, { RateLimitRequestHandler } from "express-rate-limit";
import { Request, Response } from "express";
import { env } from "../../config/env";
import { HttpStatus } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";
import { sendError } from "../utils/response.util";

export interface CreateRateLimiterOptions {
  windowMs?: number;
  max?: number;
  message?: string;
}

export const createRateLimiter = (
  options: CreateRateLimiterOptions = {}
): RateLimitRequestHandler => {
  const windowMs = options.windowMs ?? env.RATE_LIMIT_WINDOW_MS;
  const max = options.max ?? env.RATE_LIMIT_MAX;
  const message =
    options.message ?? "Too many requests from this IP, please try again later";

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req: Request, res: Response) => {
      const requestId = req.requestId || req.id || "unknown";
      sendError(
        res,
        ErrorCode.TOO_MANY_REQUESTS,
        message,
        HttpStatus.TOO_MANY_REQUESTS,
        undefined,
        requestId
      );
    },
  });
};

export const defaultRateLimiter = createRateLimiter();

// Strict rate limiter for authentication endpoints (login, registration)
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 requests per IP in 15 mins
  message: "Too many authentication attempts, please try again later",
});

// Strict rate limiter for OTP generation / resend
export const otpRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // max 5 OTP resend requests in 15 mins
  message: "Too many OTP requests, please wait before requesting another code",
});
