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
  isStudentVerified?: boolean;
  status: string;
  hasActiveMembership: boolean;
  avatarUrl?: string | null;
  membershipStatus?: string;
  studentApplication?: any;
  volunteerApplication?: any;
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
        studentApplication: true,
        volunteerApplication: true,
      },
    });

    if (!user || user.deletedAt) {
      throw new UnauthorizedError('User account not found or deactivated');
    }

    const activeRoles = new Set<Role>([user.primaryRole]);
    user.roleAssignments.forEach((ra) => {
      activeRoles.add(ra.role);
    });

    let membershipStatus: 'ACTIVE' | 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE' = 'NONE';
    if (user.subscriptions.length > 0) {
      membershipStatus = 'ACTIVE';
    } else if (user.studentApplication) {
      membershipStatus = user.studentApplication.status as 'PENDING' | 'APPROVED' | 'REJECTED';
    } else if (user.primaryRole === Role.MEMBER) {
      membershipStatus = 'PENDING';
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      primaryRole: user.primaryRole,
      roles: Array.from(activeRoles),
      avatarUrl: user.avatarUrl,
      isEmailVerified: user.isEmailVerified,
      isStudentVerified:
        user.studentApplication?.status === 'APPROVED' ||
        user.subscriptions.length > 0 ||
        user.primaryRole === Role.PRESIDENT ||
        user.primaryRole === Role.TREASURER,
      status: user.status,
      hasActiveMembership: user.subscriptions.length > 0,
      membershipStatus,
      studentApplication: user.studentApplication,
      volunteerApplication: user.volunteerApplication,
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
