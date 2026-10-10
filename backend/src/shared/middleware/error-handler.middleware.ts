import { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { logger } from "../../config/logger";
import { env } from "../../config/env";
import { AppError } from "../errors/app-error";
import { HttpStatus, HttpStatusCode } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";
import { sendError } from "../utils/response.util";
import { ApiErrorDetail } from "../types/api-response.types";

export const errorHandlerMiddleware: ErrorRequestHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  const requestId = req.requestId || req.id || "unknown";

  let statusCode: HttpStatusCode = HttpStatus.INTERNAL_SERVER_ERROR;
  let errorCode: string = ErrorCode.INTERNAL_ERROR;
  let message = "An internal server error occurred";
  let details: ApiErrorDetail[] | undefined = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.code;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
    errorCode = ErrorCode.VALIDATION_ERROR;
    message = "Request validation failed";
    details = err.errors.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
      code: issue.code,
    }));
  } else if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status: number }).status === 400
  ) {
    statusCode = HttpStatus.BAD_REQUEST;
    errorCode = ErrorCode.BAD_REQUEST;
    message = "Malformed JSON payload in request body";
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = HttpStatus.CONFLICT;
      errorCode = ErrorCode.CONFLICT;
      const target = Array.isArray(err.meta?.target)
        ? (err.meta?.target as string[]).join(", ")
        : (err.meta?.target as string) || "field";
      message = `A resource with duplicate unique value already exists (${target})`;
    } else if (err.code === "P2025") {
      statusCode = HttpStatus.NOT_FOUND;
      errorCode = ErrorCode.NOT_FOUND;
      message = "Requested database record not found";
    } else if (err.code === "P2003") {
      statusCode = HttpStatus.BAD_REQUEST;
      errorCode = ErrorCode.BAD_REQUEST;
      message = "Foreign key constraint violation on referenced entity";
    } else {
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      errorCode = ErrorCode.DATABASE_ERROR;
      message = env.isProduction
        ? "A database operation error occurred"
        : `Database query error: ${err.message}`;
    }
  } else if (err instanceof Prisma.PrismaClientInitializationError) {
    statusCode = HttpStatus.SERVICE_UNAVAILABLE;
    errorCode = ErrorCode.SERVICE_UNAVAILABLE;
    message = "Database service unavailable";
  } else {
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    errorCode = ErrorCode.INTERNAL_ERROR;
    message = env.isProduction
      ? "An unexpected internal server error occurred"
      : err.message || "An unexpected internal server error occurred";
  }

  logger.error(`[Error] ${errorCode}: ${message}`, {
    requestId,
    url: req.originalUrl,
    method: req.method,
    statusCode,
    errorCode,
    details,
    stack: err.stack,
  });

  sendError(res, errorCode, message, statusCode, details, requestId);
};
