import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError } from '../../shared/errors/AppError';
import { HandoverStatus, Role } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';

export class HandoverService {
  async listHandovers() {
    return prisma.leadershipHandover.findMany({
      include: {
        outgoingLeader: { select: { id: true, name: true, email: true } },
        incomingLeader: { select: { id: true, name: true, email: true } },
        checklistItems: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getHandoverById(id: string) {
    const handover = await prisma.leadershipHandover.findUnique({
      where: { id },
      include: {
        outgoingLeader: { select: { id: true, name: true, email: true } },
        incomingLeader: { select: { id: true, name: true, email: true } },
        checklistItems: true,
      },
    });
    if (!handover) throw new NotFoundError('Handover record not found');
    return handover;
  }

  // Create new leadership handover cycle
  async createHandover({
    role,
    outgoingLeaderId,
    incomingLeaderId,
    academicYear,
    semester,
    notes,
    checklistItems = [],
  }: {
    role: Role;
    outgoingLeaderId: string;
    incomingLeaderId: string;
    academicYear: string;
    semester: string;
    notes?: string;
    checklistItems?: Array<{ category: string; title: string; description?: string }>;
  }) {
    const defaultChecklists = [
      {
        category: 'Financial Discrepancies & Accounts',
        title: 'Review Books & Balance Statements',
        description: 'Verify bank balances, outstanding expense claims, and cash reserves.',
      },
      {
        category: 'Active Responsibilities',
        title: 'Pending Events & Tasks',
        description: 'Review active event contracts, schedules, and volunteer assignments.',
      },
      {
        category: 'Digital Assets & Credentials',
        title: 'Credentials & Passwords Handover',
        description: 'Transfer administrative access, social media, and website credentials.',
      },
      ...checklistItems,
    ];

    const handover = await prisma.leadershipHandover.create({
      data: {
        role,
        outgoingLeaderId,
        incomingLeaderId,
        academicYear,
        semester,
        notes,
        status: HandoverStatus.DRAFT,
        checklistItems: {
          create: defaultChecklists,
        },
      },
      include: { checklistItems: true },
    });

    return handover;
  }

  // Toggle checklist item
  async toggleChecklistItem(itemId: string, isCompleted: boolean) {
    return prisma.handoverChecklistItem.update({
      where: { id: itemId },
      data: {
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
    });
  }

  // Acknowledge handover (by outgoing or incoming leader)
  async acknowledgeHandover(handoverId: string, userId: string) {
    const handover = await prisma.leadershipHandover.findUnique({
      where: { id: handoverId },
      include: { checklistItems: true },
    });
    if (!handover) throw new NotFoundError('Handover not found');

    const isOutgoing = handover.outgoingLeaderId === userId;
    const isIncoming = handover.incomingLeaderId === userId;

    if (!isOutgoing && !isIncoming) {
      throw new BadRequestError('Only outgoing or incoming leaders assigned can acknowledge this handover.');
    }

    const dataToUpdate: any = {};
    if (isOutgoing) dataToUpdate.outgoingAcknowledgedAt = new Date();
    if (isIncoming) dataToUpdate.incomingAcknowledgedAt = new Date();

    const isBothAcknowledged =
      (isOutgoing && handover.incomingAcknowledgedAt) ||
      (isIncoming && handover.outgoingAcknowledgedAt);

    if (isBothAcknowledged) {
      dataToUpdate.status = HandoverStatus.COMPLETED;
    } else {
      dataToUpdate.status = HandoverStatus.ACKNOWLEDGED;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const h = await tx.leadershipHandover.update({
        where: { id: handoverId },
        data: dataToUpdate,
      });

      // If completed, execute role transfer
      if (isBothAcknowledged) {
        // Upgrade incoming leader
        await tx.user.update({
          where: { id: handover.incomingLeaderId },
          data: { primaryRole: handover.role },
        });

        await tx.roleAssignment.create({
          data: {
            userId: handover.incomingLeaderId,
            role: handover.role,
            reason: `Leadership handover completed for ${handover.academicYear}`,
            isActive: true,
          },
        });

        // Demote/step-down outgoing leader to Member
        await tx.user.update({
          where: { id: handover.outgoingLeaderId },
          data: { primaryRole: Role.MEMBER },
        });

        await tx.roleAssignment.create({
          data: {
            userId: handover.outgoingLeaderId,
            role: Role.MEMBER,
            reason: `Former ${handover.role} handed over to successor`,
            isActive: true,
          },
        });
      }

      return h;
    });

    await logAudit({
      actorId: userId,
      action: isBothAcknowledged ? 'HANDOVER_COMPLETED' : 'HANDOVER_ACKNOWLEDGED',
      entityType: 'LEADERSHIP_HANDOVER',
      entityId: handoverId,
      newState: { status: updated.status },
    });

    return updated;
  }

  // Historical Search by Academic Year, Role, or Record Type
  async searchClubMemory({
    query,
    academicYear,
    role,
  }: {
    query?: string;
    academicYear?: string;
    role?: Role;
  }) {
    const events = await prisma.event.findMany({
      where: {
        isArchived: true,
        ...(query ? { title: { contains: query } } : {}),
      },
      include: { archive: true },
      take: 20,
    });

    const handovers = await prisma.leadershipHandover.findMany({
      where: {
        status: HandoverStatus.COMPLETED,
        ...(academicYear ? { academicYear } : {}),
        ...(role ? { role } : {}),
      },
      include: {
        outgoingLeader: { select: { name: true } },
        incomingLeader: { select: { name: true } },
      },
      take: 20,
    });

    const budgets = await prisma.budget.findMany({
      where: academicYear ? { fiscalYear: academicYear } : undefined,
      include: { event: true },
      take: 20,
    });

    return {
      events,
      handovers,
      budgets,
    };
  }
}
