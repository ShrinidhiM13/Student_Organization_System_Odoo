import { AppError } from "./app-error";
import { HttpStatus } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";
import { ApiErrorDetail } from "../types/api-response.types";

export class ValidationError extends AppError {
  constructor(
    message = "The request contains invalid data",
    details: ApiErrorDetail[] = []
  ) {
    super(
      message,
      HttpStatus.UNPROCESSABLE_ENTITY,
      ErrorCode.VALIDATION_ERROR,
      details
    );
  }
}
