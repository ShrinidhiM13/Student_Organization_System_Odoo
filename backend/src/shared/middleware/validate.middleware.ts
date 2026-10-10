import { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodSchema, ZodError } from "zod";
import { ValidationError } from "../errors/validation-error";
import { ApiErrorDetail } from "../types/api-response.types";

export interface RequestValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

const formatZodErrors = (error: ZodError): ApiErrorDetail[] => {
  return error.errors.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
    code: issue.code,
  }));
};

export const validateRequest = (schemas: RequestValidationSchemas): RequestHandler => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const errorDetails: ApiErrorDetail[] = [];

    if (schemas.body) {
      const result = await schemas.body.safeParseAsync(req.body);
      if (!result.success) {
        errorDetails.push(...formatZodErrors(result.error));
      } else {
        req.body = result.data;
      }
    }

    if (schemas.query) {
      const result = await schemas.query.safeParseAsync(req.query);
      if (!result.success) {
        errorDetails.push(...formatZodErrors(result.error));
      } else {
        req.query = result.data;
      }
    }

    if (schemas.params) {
      const result = await schemas.params.safeParseAsync(req.params);
      if (!result.success) {
        errorDetails.push(...formatZodErrors(result.error));
      } else {
        req.params = result.data;
      }
    }

    if (errorDetails.length > 0) {
      next(new ValidationError("Request validation failed", errorDetails));
      return;
    }

    next();
  };
};
