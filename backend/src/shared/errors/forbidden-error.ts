import { AppError } from "./app-error";
import { HttpStatus } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";
import { ApiErrorDetail } from "../types/api-response.types";

export class ForbiddenError extends AppError {
  constructor(message = "Access denied", details?: ApiErrorDetail[]) {
    super(message, HttpStatus.FORBIDDEN, ErrorCode.FORBIDDEN, details);
  }
}
