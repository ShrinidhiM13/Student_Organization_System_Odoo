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

  async listInvoices(campaignId: string) {
    return prisma.fundraisingContribution.findMany({
      where: { campaignId },
      include: {
        collector: { select: { id: true, name: true, email: true } },
      },
      orderBy: { collectedAt: 'desc' },
    });
  }

  // Record customer exhibition craft purchase & generate official invoice
  async recordCashCollection(data: {
    campaignId: string;
    collectorId: string;
    donorName?: string;
    customerName?: string;
    donorContact?: string;
    customerContact?: string;
    amount: number;
    paymentMode?: PaymentMode;
    itemsPurchased?: string;
    notes?: string;
  }) {
    const { campaignId, collectorId, amount } = data;
    if (amount <= 0) throw new BadRequestError('Invoice purchase amount must be greater than 0');

    const customerName = data.customerName || data.donorName || 'Campus Customer';
    const customerContact = data.customerContact || data.donorContact || null;
    const itemsPurchased = data.itemsPurchased || data.notes || 'Handmade Craft / Exhibition Item';
    const paymentMode = data.paymentMode || PaymentMode.CASH;

    const invoiceNumber = `INV-EXH-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const contribution = await prisma.$transaction(async (tx) => {
      // 1. Create sale contribution record
      const contrib = await tx.fundraisingContribution.create({
        data: {
          campaignId,
          collectorId,
          donorName: customerName,
          donorContact: customerContact,
          amount,
          paymentMode,
          receiptNumber: invoiceNumber,
          notes: itemsPurchased,
        },
        include: {
          collector: { select: { id: true, name: true, email: true } },
          campaign: { select: { id: true, title: true } },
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
      action: 'GENERATE_EXHIBITION_INVOICE',
      entityType: 'FUNDRAISING_CONTRIBUTION',
      entityId: contribution.id,
      newState: { amount, invoiceNumber, customerName, itemsPurchased },
    });

    return {
      contribution,
      invoiceNumber,
      receiptNumber: invoiceNumber,
      customerName,
      customerContact,
      itemsPurchased,
      amount,
      paymentMode,
      updatedTotal: updated ? Number(updated.collectedAmount) : amount,
      issuedAt: contribution.collectedAt,
    };
  }

  // Update Fundraising Campaign
  async updateCampaign(
    id: string,
    data: {
      title?: string;
      description?: string;
      targetAmount?: number;
      startDate?: Date;
      endDate?: Date;
      headUserId?: string;
    },
    adminId: string
  ) {
    const exists = await prisma.fundraisingCampaign.findUnique({ where: { id } });
    if (!exists) throw new NotFoundError('Fundraising campaign not found');

    const updated = await prisma.fundraisingCampaign.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description && { description: data.description }),
        ...(data.targetAmount !== undefined && { targetAmount: data.targetAmount }),
        ...(data.startDate && { startDate: new Date(data.startDate) }),
        ...(data.endDate && { endDate: new Date(data.endDate) }),
        ...(data.headUserId !== undefined && { headUserId: data.headUserId }),
      },
      include: { headUser: true },
    });

    await logAudit({
      actorId: adminId,
      action: 'UPDATE_FUNDRAISER',
      entityType: 'FUNDRAISING_CAMPAIGN',
      entityId: id,
      newState: data,
    });

    return updated;
  }

  // Cancel Fundraising Campaign
  async cancelCampaign(id: string, adminId: string, reason?: string) {
    const exists = await prisma.fundraisingCampaign.findUnique({ where: { id } });
    if (!exists) throw new NotFoundError('Fundraising campaign not found');

    const updated = await prisma.fundraisingCampaign.update({
      where: { id },
      data: { status: FundraisingStatus.CANCELLED },
    });

    await logAudit({
      actorId: adminId,
      action: 'CANCEL_FUNDRAISER',
      entityType: 'FUNDRAISING_CAMPAIGN',
      entityId: id,
      previousState: { status: exists.status },
      newState: { status: FundraisingStatus.CANCELLED },
      reason: reason || 'Fundraising campaign cancelled by President',
    });

    return {
      campaign: updated,
      message: 'Fundraising campaign cancelled. Historical contributions preserved.',
    };
  }

  // Delete / Archive Fundraising Campaign
  async deleteCampaign(id: string, adminId: string) {
    const exists = await prisma.fundraisingCampaign.findUnique({ where: { id } });
    if (!exists) throw new NotFoundError('Fundraising campaign not found');

    const updated = await prisma.fundraisingCampaign.update({
      where: { id },
      data: { status: FundraisingStatus.COMPLETED },
    });

    await logAudit({
      actorId: adminId,
      action: 'ARCHIVE_FUNDRAISER',
      entityType: 'FUNDRAISING_CAMPAIGN',
      entityId: id,
      reason: 'Fundraising campaign archived by President',
    });

    return {
      campaign: updated,
      message: 'Fundraising campaign archived successfully.',
    };
  }

  // Assign Event Head to Fundraising Campaign
  async assignHead(campaignId: string, headUserId: string, adminId: string) {
    const exists = await prisma.fundraisingCampaign.findUnique({ where: { id: campaignId } });
    if (!exists) throw new NotFoundError('Fundraising campaign not found');

    const updated = await prisma.fundraisingCampaign.update({
      where: { id: campaignId },
      data: { headUserId },
      include: { headUser: true },
    });

    await prisma.roleAssignment.upsert({
      where: { id: `eventhead-${headUserId}-fnd-${campaignId}` },
      create: {
        id: `eventhead-${headUserId}-fnd-${campaignId}`,
        userId: headUserId,
        role: 'EVENT_HEAD',
        scope: `FUNDRAISER:${campaignId}`,
        assignedById: adminId,
        reason: `Assigned as Event Head for fundraiser ${exists.title}`,
        isActive: true,
      },
      update: { isActive: true },
    });

    await logAudit({
      actorId: adminId,
      action: 'ASSIGN_FUNDRAISER_HEAD',
      entityType: 'FUNDRAISING_CAMPAIGN',
      entityId: campaignId,
      newState: { headUserId },
    });

    return updated;
  }
}
