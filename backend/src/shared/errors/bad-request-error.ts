import { AppError } from "./app-error";
import { HttpStatus } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";
import { ApiErrorDetail } from "../types/api-response.types";

export class BadRequestError extends AppError {
  constructor(message = "Bad request", details?: ApiErrorDetail[]) {
    super(message, HttpStatus.BAD_REQUEST, ErrorCode.BAD_REQUEST, details);
  }
}
