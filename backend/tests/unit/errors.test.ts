import { describe, it, expect } from "vitest";
import {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  DatabaseError,
} from "../../src/shared/errors";
import { HttpStatus } from "../../src/shared/constants/http-status.constants";
import { ErrorCode } from "../../src/shared/constants/error-codes.constants";

describe("Application Error Classes Unit Tests", () => {
  it("should create AppError with default internal server error status", () => {
    const error = new AppError("Generic system failure");
    expect(error.message).toBe("Generic system failure");
    expect(error.statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(error.code).toBe(ErrorCode.INTERNAL_ERROR);
    expect(error.isOperational).toBe(true);
    expect(error.stack).toBeDefined();
  });

  it("should create BadRequestError with status 400", () => {
    const error = new BadRequestError("Invalid parameter");
    expect(error.statusCode).toBe(HttpStatus.BAD_REQUEST);
    expect(error.code).toBe(ErrorCode.BAD_REQUEST);
  });

  it("should create UnauthorizedError with status 401", () => {
    const error = new UnauthorizedError();
    expect(error.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    expect(error.code).toBe(ErrorCode.UNAUTHORIZED);
  });

  it("should create ForbiddenError with status 403", () => {
    const error = new ForbiddenError();
    expect(error.statusCode).toBe(HttpStatus.FORBIDDEN);
    expect(error.code).toBe(ErrorCode.FORBIDDEN);
  });

  it("should create NotFoundError with status 404", () => {
    const error = new NotFoundError("User not found");
    expect(error.statusCode).toBe(HttpStatus.NOT_FOUND);
    expect(error.code).toBe(ErrorCode.NOT_FOUND);
  });

  it("should create ConflictError with status 409", () => {
    const error = new ConflictError("Email already in use");
    expect(error.statusCode).toBe(HttpStatus.CONFLICT);
    expect(error.code).toBe(ErrorCode.CONFLICT);
  });

  it("should create ValidationError with status 422 and details", () => {
    const details = [{ field: "email", message: "Invalid email" }];
    const error = new ValidationError("Validation failed", details);
    expect(error.statusCode).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
    expect(error.code).toBe(ErrorCode.VALIDATION_ERROR);
    expect(error.details).toEqual(details);
  });

  it("should create DatabaseError with status 500", () => {
    const error = new DatabaseError("Query timed out");
    expect(error.statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(error.code).toBe(ErrorCode.DATABASE_ERROR);
  });
});
