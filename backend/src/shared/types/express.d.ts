import "express";

declare global {
  namespace Express {
    interface Request {
      id?: string;
      requestId?: string;
      startTime?: number;
      user?: {
        id: string;
        email: string;
        organizationId?: string;
        roles?: string[];
        permissions?: string[];
      };
    }
  }
}
