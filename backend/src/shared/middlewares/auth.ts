import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { UnauthorizedError } from '../errors/AppError';
import { Role } from '@prisma/client';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  primaryRole: Role;
  roles: Role[];
  isEmailVerified: boolean;
  status: string;
  hasActiveMembership: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authentication token missing or invalid');
    }

    const token = authHeader.split(' ')[1];
    let decoded: any;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (jwtErr) {
      throw new UnauthorizedError('Token expired or invalid');
    }

    if (!decoded || !decoded.userId) {
      throw new UnauthorizedError('Invalid token payload');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        roleAssignments: {
          where: { isActive: true },
        },
        subscriptions: {
          where: {
            status: 'ACTIVE',
            endDate: { gte: new Date() },
          },
          take: 1,
        },
      },
    });

    if (!user || user.deletedAt) {
      throw new UnauthorizedError('User account not found or deactivated');
    }

    const activeRoles = new Set<Role>([user.primaryRole]);
    user.roleAssignments.forEach((ra) => {
      activeRoles.add(ra.role);
    });

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      primaryRole: user.primaryRole,
      roles: Array.from(activeRoles),
      isEmailVerified: user.isEmailVerified,
      status: user.status,
      hasActiveMembership: user.subscriptions.length > 0,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  return requireAuth(req, res, next);
}
