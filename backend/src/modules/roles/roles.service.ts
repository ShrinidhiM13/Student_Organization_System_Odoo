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

  // President: Create a new user / committee member
  async createUser(data: {
    name: string;
    email: string;
    password?: string;
    role?: Role;
    phone?: string;
    department?: string;
    collegeName?: string;
    studentIdNumber?: string;
  }, adminId: string) {
    const existing = await prisma.user.findFirst({
      where: { email: data.email, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestError('User with this email already exists.');
    }

    const assignedRole = data.role || Role.MEMBER;
    const defaultPassword = data.password || 'Password@123';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash,
          phone: data.phone,
          primaryRole: assignedRole,
          isEmailVerified: true,
          status: 'ACTIVE',
        },
      });

      if (assignedRole !== Role.MEMBER) {
        await tx.roleAssignment.create({
          data: {
            userId: newUser.id,
            role: assignedRole,
            scope: 'GLOBAL',
            assignedById: adminId,
            reason: `Role ${assignedRole} granted during user creation by President`,
            isActive: true,
          },
        });
      }

      return newUser;
    });

    await logAudit({
      actorId: adminId,
      action: 'ADMIN_CREATE_USER',
      entityType: 'USER',
      entityId: user.id,
      newState: { name: user.name, email: user.email, role: assignedRole },
      reason: 'User created by President',
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      primaryRole: user.primaryRole,
      status: user.status,
      message: `User created successfully with role ${assignedRole}`,
    };
  }

  // President: Update member record
  async updateUser(id: string, data: {
    name?: string;
    phone?: string;
    status?: any;
    department?: string;
    collegeName?: string;
    studentIdNumber?: string;
  }, adminId: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    if (!user || user.deletedAt) {
      throw new NotFoundError('User not found');
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.phone && { phone: data.phone }),
        ...(data.status && { status: data.status }),
      },
    });

    await logAudit({
      actorId: adminId,
      action: 'ADMIN_UPDATE_USER',
      entityType: 'USER',
      entityId: id,
      previousState: { name: user.name, phone: user.phone, status: user.status },
      newState: { name: updated.name, phone: updated.phone, status: updated.status },
      reason: 'User details updated by President',
    });

    return updated;
  }

  // President: Delete / soft-delete member record
  async deleteUser(id: string, adminId: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    if (!user || user.deletedAt) {
      throw new NotFoundError('User not found');
    }

    if (user.primaryRole === Role.PRESIDENT) {
      const presCount = await prisma.user.count({
        where: { primaryRole: Role.PRESIDENT, deletedAt: null },
      });
      if (presCount <= 1) {
        throw new BadRequestError('Cannot delete the sole Club President account.');
      }
    }

    // Soft delete user and deactivate role assignments
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          deletedAt: new Date(),
          status: 'SUSPENDED',
        },
      });

      await tx.roleAssignment.updateMany({
        where: { userId: id, isActive: true },
        data: { isActive: false, expiresAt: new Date() },
      });
    });

    await logAudit({
      actorId: adminId,
      action: 'ADMIN_DELETE_USER',
      entityType: 'USER',
      entityId: id,
      reason: 'Member soft-deleted and deactivated by President',
    });

    return { message: 'User deactivated and archived successfully' };
  }

  // President: Remove role assignment / demote to Member
  async removeRoleAssignment(targetUserId: string, roleToRemove: Role, adminId: string) {
    const user = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: { roleAssignments: { where: { isActive: true } } },
    });
    if (!user) throw new NotFoundError('User not found');

    if (user.primaryRole === Role.PRESIDENT && roleToRemove === Role.PRESIDENT) {
      const count = await prisma.user.count({
        where: { primaryRole: Role.PRESIDENT, deletedAt: null },
      });
      if (count <= 1) {
        throw new BadRequestError('Cannot remove President role from the sole President.');
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.roleAssignment.updateMany({
        where: { userId: targetUserId, role: roleToRemove, isActive: true },
        data: { isActive: false, expiresAt: new Date() },
      });

      // If primaryRole matches roleToRemove, demote to MEMBER
      if (user.primaryRole === roleToRemove) {
        await tx.user.update({
          where: { id: targetUserId },
          data: { primaryRole: Role.MEMBER },
        });

        await tx.roleChangeHistory.create({
          data: {
            userId: targetUserId,
            previousRole: roleToRemove,
            newRole: Role.MEMBER,
            changedById: adminId,
            reason: `Role assignment ${roleToRemove} removed by President`,
          },
        });
      }
    });

    await logAudit({
      actorId: adminId,
      action: 'REMOVE_ROLE_ASSIGNMENT',
      entityType: 'USER',
      entityId: targetUserId,
      reason: `Removed role ${roleToRemove} by President`,
    });

    return { message: `Role assignment ${roleToRemove} removed successfully` };
  }

  // President: View administrative audit logs
  async getAuditLogs(filters?: { action?: string; entityType?: string; limit?: number }) {
    const limit = Math.min(filters?.limit || 50, 100);
    return prisma.auditLog.findMany({
      where: {
        ...(filters?.action && { action: { contains: filters.action } }),
        ...(filters?.entityType && { entityType: filters.entityType }),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
