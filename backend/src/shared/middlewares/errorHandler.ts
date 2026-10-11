import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): Response {
  logger.error(`[Error Handler] ${req.method} ${req.path}:`, err.message || err);

  // AppError (operational error)
  if (err instanceof AppError || err?.isOperational || err?.statusCode) {
    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message,
      details: err.details,
    });
  }

  // Prisma Unique Constraint Error (P2002)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = (err.meta?.target as string[])?.join(', ') || 'field';
      return res.status(409).json({
        success: false,
        message: `A record with this ${target} already exists.`,
      });
    }

    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'The requested record could not be found.',
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Database operation failed.',
      code: err.code,
    });
  }

  // Default internal server error
  const isDev = process.env.NODE_ENV !== 'production';
  return res.status(500).json({
    success: false,
    message: isDev ? err.message : 'Internal Server Error',
    ...(isDev && { stack: err.stack }),
  });
}
