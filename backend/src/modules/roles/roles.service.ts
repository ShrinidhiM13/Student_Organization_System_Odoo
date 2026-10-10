import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../shared/errors/AppError';
import { Role } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import bcrypt from 'bcryptjs';

export class RolesService {
  async getAllUsers(filters?: { role?: Role; search?: string }) {
    const where: any = { deletedAt: null };
    if (filters?.role) {
      where.OR = [
        { primaryRole: filters.role },
        { roleAssignments: { some: { role: filters.role, isActive: true } } },
      ];
    }
    if (filters?.search) {
      where.AND = [
        {
          OR: [
            { name: { contains: filters.search } },
            { email: { contains: filters.search } },
          ],
        },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        roleAssignments: { where: { isActive: true } },
        subscriptions: { where: { status: 'ACTIVE' }, take: 1, include: { plan: true } },
        studentApplication: true,
        volunteerApplication: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      primaryRole: u.primaryRole,
      roles: Array.from(new Set([u.primaryRole, ...u.roleAssignments.map((ra) => ra.role)])),
      isEmailVerified: u.isEmailVerified,
      status: u.status,
      hasActiveMembership: u.subscriptions.length > 0,
      activePlan: u.subscriptions[0]?.plan?.name || null,
      studentStatus: u.studentApplication?.status || 'NOT_SUBMITTED',
      volunteerStatus: u.volunteerApplication?.status || 'NOT_SUBMITTED',
      createdAt: u.createdAt,
    }));
  }

  async changeUserRole({
    targetUserId,
    newRole,
    reason,
    assignedById,
  }: {
    targetUserId: string;
    newRole: Role;
    reason: string;
    assignedById: string;
  }) {
    const user = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: {
        roleAssignments: { where: { isActive: true } },
      },
    });

    if (!user) {
      throw new NotFoundError('Target user not found');
    }

    // Safety: Prevent removing the last President
    if (user.primaryRole === Role.PRESIDENT && newRole !== Role.PRESIDENT) {
      const presidentCount = await prisma.user.count({
        where: { primaryRole: Role.PRESIDENT, deletedAt: null },
      });
      if (presidentCount <= 1) {
        throw new BadRequestError('Cannot downgrade the only Club President. Transfer presidential role first.');
      }
    }

    const previousRole = user.primaryRole;

    // Execute in a transaction:
    // 1. Update primary role
    // 2. Deactivate previous primary role assignment if existing
    // 3. Create new role assignment
    // 4. Record role change history
    // 5. Write audit log
    const updated = await prisma.$transaction(async (tx) => {
      await tx.roleAssignment.updateMany({
        where: { userId: user.id, role: previousRole, isActive: true },
        data: { isActive: false, expiresAt: new Date() },
      });

      await tx.roleAssignment.create({
        data: {
          userId: user.id,
          role: newRole,
          scope: 'GLOBAL',
          assignedById,
          reason,
          isActive: true,
        },
      });

      await tx.roleChangeHistory.create({
        data: {
          userId: user.id,
          previousRole,
          newRole,
          changedById: assignedById,
          reason,
        },
      });

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { primaryRole: newRole },
        include: {
          roleAssignments: { where: { isActive: true } },
        },
      });

      return updatedUser;
    });

    await logAudit({
      actorId: assignedById,
      action: 'ROLE_CHANGED',
      entityType: 'USER',
      entityId: user.id,
      previousState: { primaryRole: previousRole },
      newState: { primaryRole: newRole },
      reason,
    });

    return {
      userId: updated.id,
      name: updated.name,
      previousRole,
      newRole,
      roles: Array.from(new Set([updated.primaryRole, ...updated.roleAssignments.map((ra) => ra.role)])),
      message: `User role successfully updated to ${newRole}`,
    };
  }

  async getRoleHistory(userId?: string) {
    return prisma.roleChangeHistory.findMany({
      where: userId ? { userId } : undefined,
      include: {
        user: { select: { id: true, name: true, email: true } },
        changedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async resetUserPasswordByAdmin(targetUserId: string, newPassword: string, adminId: string) {
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: targetUserId },
      data: { passwordHash },
    });

    await logAudit({
      actorId: adminId,
      action: 'ADMIN_PASSWORD_RESET',
      entityType: 'USER',
      entityId: targetUserId,
      reason: 'Administrative password reset by President',
    });

    return { message: 'Password reset successfully' };
  }
}
