import { AppError } from "./app-error";
import { HttpStatus } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";
import { ApiErrorDetail } from "../types/api-response.types";

export class NotFoundError extends AppError {
  constructor(message = "Resource not found", details?: ApiErrorDetail[]) {
    super(message, HttpStatus.NOT_FOUND, ErrorCode.NOT_FOUND, details);
  }
}
