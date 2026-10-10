import { Request, Response, NextFunction } from 'express';
import { RolesService } from './roles.service';
import { sendSuccess } from '../../shared/utils/response';
import { Role } from '@prisma/client';
import { isRateLimitingEnabled, setRateLimitingEnabled } from '../../shared/middlewares/rateLimiter';
import { logAudit } from '../../shared/middlewares/audit';

const rolesService = new RolesService();

export class RolesController {
  async listUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const role = req.query.role as Role | undefined;
      const search = req.query.search as string | undefined;
      const users = await rolesService.getAllUsers({ role, search });
      return sendSuccess({
        res,
        data: users,
        message: 'Users retrieved successfully',
      });
    } catch (err) {
      return next(err);
    }
  }

  async changeRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { targetUserId, newRole, reason } = req.body;
      const result = await rolesService.changeUserRole({
        targetUserId,
        newRole,
        reason: reason || 'Role updated by President',
        assignedById: req.user!.id,
      });
      return sendSuccess({
        res,
        data: result,
        message: result.message,
      });
    } catch (err) {
      return next(err);
    }
  }

  async getRoleHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.query.userId as string | undefined;
      const history = await rolesService.getRoleHistory(userId);
      return sendSuccess({
        res,
        data: history,
        message: 'Role change history retrieved',
      });
    } catch (err) {
      return next(err);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { targetUserId, newPassword } = req.body;
      const result = await rolesService.resetUserPasswordByAdmin(
        targetUserId,
        newPassword,
        req.user!.id
      );
      return sendSuccess({
        res,
        data: result,
        message: result.message,
      });
    } catch (err) {
      return next(err);
    }
  }

  async getRateLimitStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const enabled = await isRateLimitingEnabled();
      return sendSuccess({
        res,
        data: { enabled },
        message: `Rate limiting is currently ${enabled ? 'active' : 'disabled'}`,
      });
    } catch (err) {
      return next(err);
    }
  }

  async toggleRateLimit(req: Request, res: Response, next: NextFunction) {
    try {
      const current = await isRateLimitingEnabled();
      const target = typeof req.body.enabled === 'boolean' ? req.body.enabled : !current;
      await setRateLimitingEnabled(target);

      await logAudit({
        actorId: req.user!.id,
        action: 'SYSTEM_RATE_LIMIT_TOGGLED',
        entityType: 'SYSTEM_CONFIG',
        entityId: 'rate_limiting',
        newState: { enabled: target },
      });

      return sendSuccess({
        res,
        data: { enabled: target },
        message: target
          ? 'Rate limiting has been turned ON by the President.'
          : 'Rate limiting has been turned OFF by the President.',
      });
    } catch (err) {
      return next(err);
    }
  }

  async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await rolesService.createUser(req.body, req.user!.id);
      return sendSuccess({
        res,
        statusCode: 201,
        data: user,
        message: user.message,
      });
    } catch (err) {
      return next(err);
    }
  }

  async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await rolesService.updateUser(req.params.id as string, req.body, req.user!.id);
      return sendSuccess({
        res,
        data: updated,
        message: 'Member details updated successfully',
      });
    } catch (err) {
      return next(err);
    }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await rolesService.deleteUser(req.params.id as string, req.user!.id);
      return sendSuccess({
        res,
        data: result,
        message: result.message,
      });
    } catch (err) {
      return next(err);
    }
  }

  async removeRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { targetUserId, role } = req.body;
      const result = await rolesService.removeRoleAssignment(targetUserId, role, req.user!.id);
      return sendSuccess({
        res,
        data: result,
        message: result.message,
      });
    } catch (err) {
      return next(err);
    }
  }

  async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const action = req.query.action as string | undefined;
      const entityType = req.query.entityType as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const logs = await rolesService.getAuditLogs({ action, entityType, limit });
      return sendSuccess({
        res,
        data: logs,
        message: 'Administrative audit logs retrieved successfully',
      });
    } catch (err) {
      return next(err);
    }
  }
}
