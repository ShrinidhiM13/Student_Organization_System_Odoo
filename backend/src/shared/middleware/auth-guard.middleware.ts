import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../errors/unauthorized-error";
import { ForbiddenError } from "../errors/forbidden-error";
import { env } from "../../config/env";
import { tokenBlocklist } from "../../infrastructure/security/token-blocklist";

export interface TokenPayload {
  userId: string;
  email: string;
  organizationId?: string;
  roles: string[];
  permissions: string[];
}

/**
 * Authentication middleware that verifies JWT access token from Authorization header.
 * Attaches authenticated user context to `req.user`.
 */
export const authenticate: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(
      new UnauthorizedError(
        "Authentication required: Please provide a valid Bearer token"
      )
    );
    return;
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    next(new UnauthorizedError("Authentication token is missing"));
    return;
  }

  try {
    const isRevoked = await tokenBlocklist.isTokenRevoked(token);
    if (isRevoked) {
      next(new UnauthorizedError("Authentication token has been revoked"));
      return;
    }

    const secret = env.JWT_SECRET;
    const decoded = jwt.verify(token, secret) as TokenPayload;

    req.user = {
      id: decoded.userId,
      email: decoded.email,
      organizationId: decoded.organizationId,
      roles: decoded.roles || [],
      permissions: decoded.permissions || [],
    };

    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      next(new UnauthorizedError("Authentication token has expired"));
      return;
    }
    next(new UnauthorizedError("Invalid authentication token"));
  }
};

export const requireAuthentication = authenticate;

/**
 * Authorization guard: verifies user has granular permission.
 */
export const requirePermission = (permission: string): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    const hasPermission = req.user.permissions?.includes(permission);
    if (!hasPermission) {
      next(
        new ForbiddenError(
          `Forbidden: Missing required permission '${permission}'`
        )
      );
      return;
    }

    next();
  };
};

/**
 * Authorization guard: verifies organization scope.
 */
export const requireOrganizationScope = (
  orgIdParam = "organizationId"
): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    const targetOrgId = req.params[orgIdParam];
    if (
      req.user.organizationId &&
      targetOrgId &&
      req.user.organizationId !== targetOrgId
    ) {
      next(
        new ForbiddenError(
          "Forbidden: You do not have authorization for this organization scope"
        )
      );
      return;
    }

    next();
  };
};
