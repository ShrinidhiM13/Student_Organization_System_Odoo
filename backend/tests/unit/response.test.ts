import { describe, it, expect, vi } from "vitest";
import { Response } from "express";
import { sendSuccess, sendError } from "../../src/shared/utils/response.util";
import { HttpStatus } from "../../src/shared/constants/http-status.constants";
import { ErrorCode } from "../../src/shared/constants/error-codes.constants";

describe("Response Utility Unit Tests", () => {
  const createMockResponse = () => {
    const res = {} as Response;
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  };

  it("should format successful response with success: true and data", () => {
    const res = createMockResponse();
    const data = { id: "123", name: "Alpha Club" };

    sendSuccess(res, data, HttpStatus.CREATED, { total: 1 });

    expect(res.status).toHaveBeenCalledWith(HttpStatus.CREATED);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data,
      meta: { total: 1 },
    });
  });

  it("should format error response with success: false and requestId", () => {
    const res = createMockResponse();
    const details = [{ field: "name", message: "Name is required" }];

    sendError(
      res,
      ErrorCode.VALIDATION_ERROR,
      "Validation failed",
      HttpStatus.UNPROCESSABLE_ENTITY,
      details,
      "req-abc-123"
    );

    expect(res.status).toHaveBeenCalledWith(HttpStatus.UNPROCESSABLE_ENTITY);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: "Validation failed",
        details,
      },
      requestId: "req-abc-123",
    });
  });
});
