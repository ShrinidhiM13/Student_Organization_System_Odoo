import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError } from '../../shared/errors/AppError';
import { FundraisingStatus, PaymentMode } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import { socketEvents } from '../../shared/websocket/socket';

export class FundraisingService {
  async listCampaigns(status?: FundraisingStatus) {
    return prisma.fundraisingCampaign.findMany({
      where: status ? { status } : undefined,
      include: {
        headUser: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true } },
        _count: { select: { contributions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCampaignById(id: string) {
    const campaign = await prisma.fundraisingCampaign.findUnique({
      where: { id },
      include: {
        headUser: { select: { id: true, name: true, email: true } },
        contributions: {
          include: {
            collector: { select: { id: true, name: true, email: true } },
          },
          orderBy: { collectedAt: 'desc' },
        },
      },
    });
    if (!campaign) throw new NotFoundError('Campaign not found');
    return campaign;
  }

  async createCampaign(
    data: {
      title: string;
      description: string;
      targetAmount: number;
      startDate: Date;
      endDate?: Date;
      headUserId?: string;
    },
    createdById: string
  ) {
    const campaign = await prisma.fundraisingCampaign.create({
      data: {
        title: data.title,
        description: data.description,
        targetAmount: data.targetAmount,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        headUserId: data.headUserId,
        createdById,
        status: FundraisingStatus.ACTIVE,
      },
    });

    await logAudit({
      actorId: createdById,
      action: 'CREATE_FUNDRAISER',
      entityType: 'FUNDRAISING_CAMPAIGN',
      entityId: campaign.id,
      newState: { targetAmount: data.targetAmount },
    });

    return campaign;
  }

  // Record cash collection (e.g. at bake sale table)
  async recordCashCollection({
    campaignId,
    collectorId,
    donorName,
    donorContact,
    amount,
    notes,
  }: {
    campaignId: string;
    collectorId: string;
    donorName: string;
    donorContact?: string;
    amount: number;
    notes?: string;
  }) {
    if (amount <= 0) throw new BadRequestError('Amount must be greater than 0');

    const receiptNumber = `FND-${campaignId.slice(0, 4)}-${Date.now()}`;

    const contribution = await prisma.$transaction(async (tx) => {
      // 1. Create contribution
      const contrib = await tx.fundraisingContribution.create({
        data: {
          campaignId,
          collectorId,
          donorName,
          donorContact,
          amount,
          paymentMode: PaymentMode.CASH,
          receiptNumber,
          notes,
        },
      });

      // 2. Increment campaign collectedAmount atomically
      await tx.$executeRawUnsafe(
        'UPDATE `FundraisingCampaign` SET `collectedAmount` = `collectedAmount` + ? WHERE `id` = ?',
        amount,
        campaignId
      );

      return contrib;
    });

    const updated = await prisma.fundraisingCampaign.findUnique({
      where: { id: campaignId },
    });
    if (updated) {
      socketEvents.emitFundraisingUpdate(
        campaignId,
        Number(updated.collectedAmount),
        Number(updated.targetAmount)
      );
    }

    await logAudit({
      actorId: collectorId,
      action: 'RECORD_CASH_COLLECTION',
      entityType: 'FUNDRAISING_CONTRIBUTION',
      entityId: contribution.id,
      newState: { amount, receiptNumber },
    });

    return {
      contribution,
      updatedTotal: updated ? Number(updated.collectedAmount) : amount,
      receiptNumber,
    };
  }
}
