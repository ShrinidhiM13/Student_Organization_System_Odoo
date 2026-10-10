import { Response } from "express";
import { HttpStatus, HttpStatusCode } from "../constants/http-status.constants";
import {
  ApiSuccessResponse,
  ApiErrorResponse,
  ApiErrorDetail,
} from "../types/api-response.types";

export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode: HttpStatusCode = HttpStatus.OK,
  meta?: Record<string, unknown>
): Response => {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(meta ? { meta } : {}),
  };

  return res.status(statusCode).json(payload);
};

export const sendError = (
  res: Response,
  code: string,
  message: string,
  statusCode: HttpStatusCode = HttpStatus.INTERNAL_SERVER_ERROR,
  details?: ApiErrorDetail[],
  requestId = "unknown"
): Response => {
  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
    },
    requestId,
  };

  return res.status(statusCode).json(payload);
};
