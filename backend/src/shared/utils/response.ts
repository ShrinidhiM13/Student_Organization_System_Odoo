import { Response } from 'express';

export interface ApiResponseOptions<T = any> {
  res: Response;
  statusCode?: number;
  message?: string;
  data?: T;
  meta?: any;
}

export function sendSuccess<T = any>({
  res,
  statusCode = 200,
  message,
  data,
  meta,
}: ApiResponseOptions<T>): Response {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
}

export function sendError({
  res,
  statusCode = 500,
  message = 'An unexpected error occurred',
  error,
}: {
  res: Response;
  statusCode?: number;
  message?: string;
  error?: any;
}): Response {
  return res.status(statusCode).json({
    success: false,
    message,
    error,
  });
}
