import { AppError } from "./app-error";
import { HttpStatus } from "../constants/http-status.constants";
import { ErrorCode } from "../constants/error-codes.constants";

export class DatabaseError extends AppError {
  constructor(message = "A database error occurred", isOperational = true) {
    super(
      message,
      HttpStatus.INTERNAL_SERVER_ERROR,
      ErrorCode.DATABASE_ERROR,
      undefined,
      isOperational
    );
  }
}
