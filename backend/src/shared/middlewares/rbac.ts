import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';
import { prisma } from '../../config/prisma';

export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    // PRESIDENT has club-wide administrative permissions
    if (req.user.roles.includes(Role.PRESIDENT)) {
      return next();
    }

    const hasRole = allowedRoles.some((r) => req.user!.roles.includes(r));
    if (!hasRole) {
      return next(
        new ForbiddenError(
          `Access denied. Requires one of roles: ${allowedRoles.join(', ')}`
        )
      );
    }

    return next();
  };
}

export const requirePresident = requireRole(Role.PRESIDENT);
export const requireTreasurer = requireRole(Role.TREASURER);

// Strict role enforcement where President is NOT automatically granted access
// Used for Treasurer-exclusive financial operations: budget creation, claim review, reimbursement, manual income
export function requireStrictRole(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    const hasRole = allowedRoles.some((r) => req.user!.roles.includes(r));
    if (!hasRole) {
      return next(
        new ForbiddenError(
          `Financial access denied. Only authorized financial roles (${allowedRoles.join(
            ', '
          )}) have permission. Club President and other roles are strictly prohibited from approving, modifying, or managing financial records.`
        )
      );
    }

    return next();
  };
}

export const requireTreasurerStrict = requireStrictRole(Role.TREASURER);

export function requireEventHead(eventIdParam = 'eventId') {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      // President can manage all events
      if (req.user.roles.includes(Role.PRESIDENT)) {
        return next();
      }

      const eventId =
        req.params[eventIdParam] ||
        req.body?.eventId ||
        (req.query?.[eventIdParam] as string) ||
        (req.query?.eventId as string);
      if (!eventId) {
        throw new ForbiddenError('Event ID required to verify Event Head permissions');
      }

      const isAssigned = await prisma.eventHeadAssignment.findUnique({
        where: {
          eventId_userId: {
            eventId,
            userId: req.user.id,
          },
        },
      });

      if (!isAssigned) {
        throw new ForbiddenError('You are not assigned as Event Head for this event');
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export function requireCampaignHead(campaignIdParam = 'id') {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      // President has full administrative rights
      if (req.user.roles.includes(Role.PRESIDENT)) {
        return next();
      }

      const campaignId =
        req.params[campaignIdParam] ||
        req.body?.campaignId ||
        (req.query?.[campaignIdParam] as string) ||
        (req.query?.campaignId as string);
      if (!campaignId) {
        throw new ForbiddenError('Campaign ID required to verify permissions');
      }

      const campaign = await prisma.fundraisingCampaign.findUnique({
        where: { id: campaignId },
        select: { headUserId: true },
      });

      if (!campaign || campaign.headUserId !== req.user.id) {
        throw new ForbiddenError('You are not assigned as Head for this fundraising campaign');
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export function requireActiveMember() {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (req.user.roles.includes(Role.PRESIDENT)) {
      return next();
    }

    if (!req.user.roles.includes(Role.MEMBER)) {
      return next(new ForbiddenError('Access restricted to Organization Members'));
    }

    if (!req.user.hasActiveMembership) {
      return next(
        new ForbiddenError('Active paid membership subscription is required')
      );
    }

    return next();
  };
}
