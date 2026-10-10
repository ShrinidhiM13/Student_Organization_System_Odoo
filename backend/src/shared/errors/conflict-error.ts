import { AppError } from "./app-error";
import { HttpStatus } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";
import { ApiErrorDetail } from "../types/api-response.types";

export class ConflictError extends AppError {
  constructor(message = "Resource conflict", details?: ApiErrorDetail[]) {
    super(message, HttpStatus.CONFLICT, ErrorCode.CONFLICT, details);
  }
}
