import { Request, Response, NextFunction } from "express";
import { NotFoundError } from "../errors/not-found-error";

export const notFoundMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  next(new NotFoundError(`Endpoint '${req.method} ${req.originalUrl}' not found`));
};
