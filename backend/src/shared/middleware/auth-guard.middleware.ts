import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../errors/unauthorized-error";
import { ForbiddenError } from "../errors/forbidden-error";
import { env } from "../../config/env";
import { tokenBlocklist } from "../../infrastructure/security/token-blocklist";

export interface TokenPayload {
  userId: string;
  email: string;
  roles: string[];
  permissions: string[];
}

/**
 * Authentication middleware that verifies JWT access token from Authorization header.
 * Checks Redis token blocklist for instant revocation.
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
 * Authorization guard: verifies user has granular permission key.
 */
export const requirePermission = (permission: string): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    // Admins implicitly bypass granular permission checks
    if (req.user.roles?.includes("ADMIN") || req.user.roles?.includes("SUPER_ADMIN")) {
      next();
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
 * Authorization guard: verifies user has at least one of the allowed roles.
 */
export const requireRole = (...allowedRoles: string[]): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    const userRoles = req.user.roles || [];
    const hasRole =
      userRoles.includes("ADMIN") ||
      userRoles.includes("SUPER_ADMIN") ||
      allowedRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      next(
        new ForbiddenError(
          `Forbidden: Requires one of roles: [${allowedRoles.join(", ")}]`
        )
      );
      return;
    }

    next();
  };
};

/**
 * Resource-level authorization: verifies that the authenticated user owns the resource,
 * or possesses an elevated administrative role.
 */
export const requireOwnershipOrRole = (
  paramUserIdField = "userId",
  ...allowedRoles: string[]
): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    const targetUserId = req.params[paramUserIdField] || req.body[paramUserIdField];
    const isOwner = targetUserId && req.user.id === targetUserId;

    const userRoles = req.user.roles || [];
    const hasElevatedRole =
      userRoles.includes("ADMIN") ||
      userRoles.includes("SUPER_ADMIN") ||
      allowedRoles.some((role) => userRoles.includes(role));

    if (!isOwner && !hasElevatedRole) {
      next(
        new ForbiddenError(
          "Forbidden: You do not have permission to access or modify this resource"
        )
      );
      return;
    }

    next();
  };
};

/**
 * Optional authentication: attaches user if a valid Bearer token is provided,
 * but does not reject requests if unauthenticated.
 */
export const optionalAuthenticate: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }
  return authenticate(req, res, next);
};
