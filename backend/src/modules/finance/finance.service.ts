import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../shared/errors/AppError';
import { ClaimStatus, ExpenseCategory, Role, AdjustmentType, PaymentType, PaymentStatus } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import crypto from 'crypto';
import { env } from '../../config/env';
import { cacheService } from '../../shared/services/cache.service';
import { queueService } from '../../shared/services/queue.service';

export class FinanceService {
  // OCR processing (DeepSeek API or fallback parser)
  async parseReceiptOcr(fileUrl: string, rawText?: string) {
    let merchantName = 'Local Merchant';
    let extractedAmount = 250.0;
    let taxAmount = 12.5;
    let receiptDate = new Date();

    if (rawText) {
      // Heuristic extraction
      const amountMatch = rawText.match(/(?:total|amount|rs|inr|₹)\s*[:.]?\s*(\d+(?:\.\d{1,2})?)/i);
      if (amountMatch) extractedAmount = parseFloat(amountMatch[1]);

      const taxMatch = rawText.match(/(?:tax|gst|vat)\s*[:.]?\s*(\d+(?:\.\d{1,2})?)/i);
      if (taxMatch) taxAmount = parseFloat(taxMatch[1]);
    } else if (env.DEEPSEEK_API_KEY) {
      try {
        // DeepSeek API OCR call
        const response = await fetch(`${env.DEEPSEEK_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              {
                role: 'user',
                content: `Extract merchant name, total amount, tax amount, and date from this receipt URL or text: ${fileUrl}. Return strictly JSON with keys: merchantName, amount, tax, date`,
              },
            ],
            response_format: { type: 'json_object' },
          }),
        });
        if (response.ok) {
          const resData: any = await response.json();
          const parsed = JSON.parse(resData.choices[0].message.content);
          if (parsed.merchantName) merchantName = parsed.merchantName;
          if (parsed.amount) extractedAmount = parseFloat(parsed.amount);
          if (parsed.tax) taxAmount = parseFloat(parsed.tax);
          if (parsed.date) receiptDate = new Date(parsed.date);
        }
      } catch (err: any) {
        console.warn('[OCR API warning]: DeepSeek extraction fallback to heuristics');
      }
    }

    // Check potential duplicate receipt hash
    const fileHash = crypto.createHash('md5').update(fileUrl + extractedAmount).digest('hex');
    const existingDuplicate = await prisma.expenseReceipt.findFirst({
      where: { fileHash },
      include: { expenseClaim: true },
    });

    const isPotentialDuplicate = !!existingDuplicate;
    const duplicateWarningReason = isPotentialDuplicate
      ? `Potential duplicate detected: identical receipt file matches claim #${existingDuplicate.expenseClaim.claimNumber}`
      : null;

    return {
      fileUrl,
      fileHash,
      merchantName,
      extractedAmount,
      taxAmount,
      receiptDate,
      isPotentialDuplicate,
      duplicateWarningReason,
    };
  }

  // Submit Expense Claim
  async submitExpenseClaim({
    userId,
    eventId,
    budgetId,
    category,
    amount,
    description,
    receipts,
  }: {
    userId: string;
    eventId?: string;
    budgetId?: string;
    category?: ExpenseCategory;
    amount: number;
    description: string;
    receipts: Array<{
      fileUrl: string;
      merchantName?: string;
      receiptDate?: Date;
      extractedAmount?: number;
      taxAmount?: number;
      ocrRawText?: string;
    }>;
  }) {
    if (amount <= 0) throw new BadRequestError('Claim amount must be greater than 0');

    const claimNumber = `CLM-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const claim = await prisma.$transaction(async (tx) => {
      let resolvedCategory: ExpenseCategory = ExpenseCategory.SUPPLIES;
      if (category) {
        const catUpper = String(category).toUpperCase().trim();
        if (Object.values(ExpenseCategory).includes(catUpper as any)) {
          resolvedCategory = catUpper as ExpenseCategory;
        } else if (catUpper === 'LOGISTICS' || catUpper === 'VENUE') {
          resolvedCategory = ExpenseCategory.EQUIPMENT;
        } else if (catUpper === 'REFRESHMENTS' || catUpper === 'FOOD') {
          resolvedCategory = ExpenseCategory.FOOD_BEVERAGE;
        } else if (catUpper === 'TECHNICAL') {
          resolvedCategory = ExpenseCategory.EQUIPMENT;
        } else if (catUpper === 'MARKETING' || catUpper === 'BANNERS') {
          resolvedCategory = ExpenseCategory.MARKETING;
        } else if (catUpper === 'MISCELLANEOUS') {
          resolvedCategory = ExpenseCategory.MISC;
        }
      }

      const newClaim = await tx.expenseClaim.create({
        data: {
          claimNumber,
          userId,
          eventId,
          budgetId,
          category: resolvedCategory,
          amount,
          description,
          status: ClaimStatus.PENDING,
        },
      });

      if (receipts && receipts.length > 0) {
        for (const r of receipts) {
          const fileHash = crypto.createHash('md5').update(r.fileUrl + (r.extractedAmount || amount)).digest('hex');
          const existingReceipt = await tx.expenseReceipt.findFirst({
            where: { fileHash },
            include: { expenseClaim: true },
          });

          const isPotentialDuplicate = !!existingReceipt;
          const duplicateWarningReason = isPotentialDuplicate
            ? `Duplicate warning: identical receipt matches existing claim #${existingReceipt.expenseClaim.claimNumber}`
            : null;

          await tx.expenseReceipt.create({
            data: {
              expenseClaimId: newClaim.id,
              fileUrl: r.fileUrl,
              fileHash,
              merchantName: r.merchantName,
              receiptDate: r.receiptDate ? new Date(r.receiptDate) : new Date(),
              extractedAmount: r.extractedAmount || amount,
              taxAmount: r.taxAmount || 0,
              ocrRawText: r.ocrRawText,
              isPotentialDuplicate,
              duplicateWarningReason,
            },
          });
        }
      }

      return newClaim;
    });

    await logAudit({
      actorId: userId,
      action: 'SUBMIT_EXPENSE_CLAIM',
      entityType: 'EXPENSE_CLAIM',
      entityId: claim.id,
      newState: { claimNumber, amount },
    });

    return claim;
  }

  // Treasurer: Review Expense Claim (Approve / Reject / Correction)
  async reviewExpenseClaim(data: {
    claimId: string;
    decision: 'APPROVED' | 'REJECTED' | 'CORRECTION_REQUESTED';
    rejectionReason?: string;
    treasurerId?: string;
    reviewerId?: string;
  }) {
    const { claimId, decision, rejectionReason } = data;
    const treasurerId = data.treasurerId || data.reviewerId;
    if (!treasurerId) {
      throw new BadRequestError('Reviewer ID is required');
    }

    const claim = await prisma.expenseClaim.findUnique({
      where: { id: claimId },
      include: { budget: true },
    });

    if (!claim) throw new NotFoundError('Expense claim not found');

    // Rule: The Club President and other non-treasurer roles are strictly prohibited from approving financial claims
    const reviewer = await prisma.user.findUnique({
      where: { id: treasurerId },
      include: { roleAssignments: { where: { isActive: true } } },
    });
    const reviewerRoles = Array.from(
      new Set([reviewer?.primaryRole, ...(reviewer?.roleAssignments.map((r) => r.role) || [])])
    );
    if (!reviewerRoles.includes(Role.TREASURER)) {
      throw new ForbiddenError(
        'The Club President is strictly prohibited from approving, modifying, or reviewing financial expense claims. Only the Treasurer holds financial authorization.'
      );
    }

    // Rule: User CANNOT approve their own expense claims!
    if (claim.userId === treasurerId) {
      throw new ForbiddenError('Treasurer cannot approve their own expense claims! Another authorized administrator must review.');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedClaim = await tx.expenseClaim.update({
        where: { id: claimId },
        data: {
          status: decision as ClaimStatus,
          approvedById: decision === 'APPROVED' ? treasurerId : null,
          approvedAt: decision === 'APPROVED' ? new Date() : null,
          rejectionReason: decision !== 'APPROVED' ? rejectionReason : null,
        },
      });

      // If approved and attached to budget, increment spentAmount
      if (decision === 'APPROVED' && claim.budgetId) {
        await tx.budget.update({
          where: { id: claim.budgetId },
          data: { spentAmount: { increment: claim.amount } },
        });
      }

      return updatedClaim;
    });

    await logAudit({
      actorId: treasurerId,
      action: `EXPENSE_CLAIM_${decision}`,
      entityType: 'EXPENSE_CLAIM',
      entityId: claimId,
      newState: { status: decision, rejectionReason },
    });

    await cacheService.del('cache:finance:*');

    await queueService.enqueueNotification({
      userId: claim.userId,
      title: 'Expense Claim Decision',
      message: `Your expense claim of ₹${claim.amount} was ${decision.toLowerCase()}.${rejectionReason ? ` Reason: ${rejectionReason}` : ''}`,
      link: '/dashboard/member',
    });

    return updated;
  }

  // Treasurer: Mark Reimbursement Paid
  async markReimbursed(claimId: string, reimbursementRefOrTreasurerId: string, treasurerId?: string) {
    const claim = await prisma.expenseClaim.findUnique({ where: { id: claimId } });
    if (!claim) throw new NotFoundError('Expense claim not found');

    const effectiveTreasurerId = treasurerId || reimbursementRefOrTreasurerId;
    const reimbursementRef = treasurerId ? reimbursementRefOrTreasurerId : `REIMB-${Date.now()}`;

    const user = await prisma.user.findUnique({
      where: { id: effectiveTreasurerId },
      include: { roleAssignments: { where: { isActive: true } } },
    });
    const roles = Array.from(new Set([user?.primaryRole, ...(user?.roleAssignments.map((r) => r.role) || [])]));
    if (!roles.includes(Role.TREASURER)) {
      throw new ForbiddenError(
        'The Club President is strictly prohibited from disbursing funds or marking reimbursements. Only the Treasurer holds financial authorization.'
      );
    }

    if (claim.status !== ClaimStatus.APPROVED) {
      throw new BadRequestError('Only approved expense claims can be reimbursed');
    }

    const updated = await prisma.expenseClaim.update({
      where: { id: claimId },
      data: {
        status: ClaimStatus.REIMBURSED,
        reimbursementRef,
        reimbursedAt: new Date(),
      },
    });

    await logAudit({
      actorId: treasurerId,
      action: 'EXPENSE_REIMBURSED',
      entityType: 'EXPENSE_CLAIM',
      entityId: claimId,
      newState: { status: 'REIMBURSED', reimbursementRef },
    });

    await cacheService.del('cache:finance:*');

    await queueService.enqueueNotification({
      userId: claim.userId,
      title: 'Expense Claim Reimbursed',
      message: `Your approved expense claim of ₹${claim.amount} has been reimbursed (Ref: ${reimbursementRef}).`,
      link: '/dashboard/member',
    });

    return updated;
  }

  // Budgets CRUD
  async createBudget(data: {
    title: string;
    eventId?: string;
    fiscalYear: string;
    allocatedAmount: number;
    createdById: string;
  }) {
    const creator = await prisma.user.findUnique({
      where: { id: data.createdById },
      include: { roleAssignments: { where: { isActive: true } } },
    });
    const roles = Array.from(new Set([creator?.primaryRole, ...(creator?.roleAssignments.map((r) => r.role) || [])]));
    if (!roles.includes(Role.TREASURER) && !roles.includes(Role.PRESIDENT)) {
      throw new ForbiddenError(
        'Only the Treasurer and President hold authorization to create budget allocations.'
      );
    }

    const budget = await prisma.budget.create({
      data: {
        title: data.title,
        eventId: data.eventId,
        fiscalYear: data.fiscalYear,
        allocatedAmount: data.allocatedAmount,
        createdById: data.createdById,
      },
    });

    await logAudit({
      actorId: data.createdById,
      action: 'CREATE_BUDGET',
      entityType: 'BUDGET',
      entityId: budget.id,
      newState: { title: budget.title, allocatedAmount: budget.allocatedAmount },
    });

    await cacheService.del('cache:finance:*');
    return budget;
  }

  async updateBudget(
    id: string,
    data: {
      title?: string;
      eventId?: string;
      fiscalYear?: string;
      allocatedAmount?: number;
    },
    treasurerId: string
  ) {
    const creator = await prisma.user.findUnique({
      where: { id: treasurerId },
      include: { roleAssignments: { where: { isActive: true } } },
    });
    const roles = Array.from(new Set([creator?.primaryRole, ...(creator?.roleAssignments.map((r) => r.role) || [])]));
    if (!roles.includes(Role.TREASURER) && !roles.includes(Role.PRESIDENT)) {
      throw new ForbiddenError(
        'Only the Treasurer and President hold authorization to modify budget allocations.'
      );
    }

    const budget = await prisma.budget.findUnique({ where: { id } });
    if (!budget) throw new NotFoundError('Budget not found');

    const updated = await prisma.budget.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.eventId !== undefined && { eventId: data.eventId }),
        ...(data.fiscalYear && { fiscalYear: data.fiscalYear }),
        ...(data.allocatedAmount !== undefined && { allocatedAmount: Number(data.allocatedAmount) }),
      },
    });

    await logAudit({
      actorId: treasurerId,
      action: 'UPDATE_BUDGET',
      entityType: 'BUDGET',
      entityId: id,
      newState: data,
    });

    await cacheService.del('cache:finance:*');
    return updated;
  }

  async deleteBudget(id: string, treasurerId: string) {
    const creator = await prisma.user.findUnique({
      where: { id: treasurerId },
      include: { roleAssignments: { where: { isActive: true } } },
    });
    const roles = Array.from(new Set([creator?.primaryRole, ...(creator?.roleAssignments.map((r) => r.role) || [])]));
    if (!roles.includes(Role.TREASURER) && !roles.includes(Role.PRESIDENT)) {
      throw new ForbiddenError(
        'Only the Treasurer and President hold authorization to delete budget allocations.'
      );
    }

    const budget = await prisma.budget.findUnique({
      where: { id },
      include: { _count: { select: { expenseClaims: true } } },
    });
    if (!budget) throw new NotFoundError('Budget not found');

    if (budget._count.expenseClaims > 0) {
      throw new BadRequestError('Cannot delete budget with associated expense claims. Record integrity must be preserved.');
    }

    await prisma.budget.delete({ where: { id } });

    await logAudit({
      actorId: treasurerId,
      action: 'DELETE_BUDGET',
      entityType: 'BUDGET',
      entityId: id,
      previousState: { title: budget.title, allocatedAmount: budget.allocatedAmount },
    });

    await cacheService.del('cache:finance:*');
    return { success: true, message: 'Budget deleted successfully' };
  }

  async listBudgets() {
    return prisma.budget.findMany({
      include: {
        event: { select: { id: true, title: true } },
        _count: { select: { expenseClaims: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Sponsors & Receipts
  async createSponsor(data: {
    eventId: string;
    name: string;
    logoUrl?: string;
    contributionAmount: number;
    notes?: string;
    createdById: string;
  }) {
    const receiptNumber = `SPON-${data.eventId.slice(0, 4)}-${Date.now()}`;
    const sponsor = await prisma.sponsor.create({
      data: {
        eventId: data.eventId,
        name: data.name,
        logoUrl: data.logoUrl,
        contributionAmount: data.contributionAmount,
        receiptNumber,
        notes: data.notes,
        createdById: data.createdById,
      },
      include: { event: { select: { id: true, title: true } } },
    });

    await logAudit({
      actorId: data.createdById,
      action: 'CREATE_SPONSOR',
      entityType: 'SPONSOR',
      entityId: sponsor.id,
      newState: { name: sponsor.name, contributionAmount: sponsor.contributionAmount, receiptNumber },
    });

    await cacheService.del('cache:finance:*');
    return sponsor;
  }

  async listSponsors(eventId?: string) {
    return prisma.sponsor.findMany({
      where: eventId ? { eventId } : undefined,
      include: {
        event: { select: { id: true, title: true, startDate: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateSponsor(
    id: string,
    data: {
      name?: string;
      contributionAmount?: number;
      notes?: string;
      logoUrl?: string;
      eventId?: string;
    },
    adminId: string
  ) {
    const existing = await prisma.sponsor.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Sponsor not found');

    const updated = await prisma.sponsor.update({
      where: { id },
      data: {
        name: data.name,
        contributionAmount: data.contributionAmount,
        notes: data.notes,
        logoUrl: data.logoUrl,
        eventId: data.eventId,
      },
      include: { event: { select: { id: true, title: true } } },
    });

    await logAudit({
      actorId: adminId,
      action: 'UPDATE_SPONSOR',
      entityType: 'SPONSOR',
      entityId: id,
      previousState: { name: existing.name, contributionAmount: existing.contributionAmount },
      newState: { name: updated.name, contributionAmount: updated.contributionAmount },
    });

    await cacheService.del('cache:finance:*');
    return updated;
  }

  async deleteSponsor(id: string, adminId: string) {
    const existing = await prisma.sponsor.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Sponsor not found');

    await prisma.sponsor.delete({ where: { id } });

    await logAudit({
      actorId: adminId,
      action: 'DELETE_SPONSOR',
      entityType: 'SPONSOR',
      entityId: id,
      previousState: { name: existing.name, contributionAmount: existing.contributionAmount, receiptNumber: existing.receiptNumber },
    });

    await cacheService.del('cache:finance:*');
    return { success: true, message: 'Sponsor record deleted successfully' };
  }

  // Manual Income Entry (Allowed for both President and Treasurer)
  async recordManualIncome(data: {
    type?: any;
    amount: number;
    description: string;
    referenceId?: string;
    createdById?: string;
    userId?: string;
  }) {
    const createdById = data.createdById || data.userId;
    if (!createdById) {
      throw new BadRequestError('CreatedById or userId is required');
    }
    const creator = await prisma.user.findUnique({
      where: { id: createdById },
      include: { roleAssignments: { where: { isActive: true } } },
    });
    const roles = Array.from(new Set([creator?.primaryRole, ...(creator?.roleAssignments.map((r) => r.role) || [])]));
    if (roles.includes(Role.PRESIDENT)) {
      throw new ForbiddenError(
        'Club President is strictly prohibited from creating manual income ledger entries. Only the Treasurer holds authorization.'
      );
    }
    if (!roles.includes(Role.TREASURER)) {
      throw new ForbiddenError(
        'Only the Treasurer holds authorization to record manual income entries.'
      );
    }

    let resolvedType: AdjustmentType = AdjustmentType.INTERNAL_SALES;
    const rawType = String(data.type || '').toUpperCase();
    if (rawType.includes('DONATION')) {
      resolvedType = AdjustmentType.INCOME_DONATION;
    } else if (rawType.includes('REVERSAL')) {
      resolvedType = AdjustmentType.CORRECTION_REVERSAL;
    } else if (rawType.includes('AUDIT')) {
      resolvedType = AdjustmentType.AUDIT_ADJUSTMENT;
    } else {
      resolvedType = AdjustmentType.INTERNAL_SALES;
    }

    const adjustment = await prisma.financialAdjustment.create({
      data: {
        type: resolvedType,
        amount: Number(data.amount),
        description: data.description,
        referenceId: data.referenceId,
        createdById: createdById,
      },
    });

    await logAudit({
      actorId: createdById,
      action: 'RECORD_MANUAL_INCOME',
      entityType: 'FINANCIAL_ADJUSTMENT',
      entityId: adjustment.id,
      newState: { type: resolvedType, amount: data.amount, description: data.description },
    });

    await cacheService.del('cache:finance:*');
    return adjustment;
  }


  // Comprehensive Financial Dashboard & Reporting
  async getFinancialOverview() {
    return cacheService.remember('cache:finance:overview', 15, async () => {
      // 1. Membership Dues
      const membershipTotal = await prisma.paymentTransaction.aggregate({
        where: { type: PaymentType.MEMBERSHIP, status: PaymentStatus.CAPTURED },
        _sum: { amount: true },
      });

      // 2. Ticket Sales
      const ticketTotal = await prisma.paymentTransaction.aggregate({
        where: { type: PaymentType.EVENT_TICKET, status: PaymentStatus.CAPTURED },
        _sum: { amount: true },
      });

      // 3. Merchandise Sales
      const merchTotal = await prisma.paymentTransaction.aggregate({
        where: { type: PaymentType.MERCHANDISE, status: PaymentStatus.CAPTURED },
        _sum: { amount: true },
      });

      // 4. Fundraising Collections
      const fundraisingTotal = await prisma.fundraisingContribution.aggregate({
        _sum: { amount: true },
      });

      // 5. Sponsors
      const sponsorTotal = await prisma.sponsor.aggregate({
        _sum: { contributionAmount: true },
      });

      // 6. Manual Adjustments / Incomes
      const adjustmentsTotal = await prisma.financialAdjustment.aggregate({
        _sum: { amount: true },
      });

      // 7. Approved & Reimbursed Expenses
      const expensesTotal = await prisma.expenseClaim.aggregate({
        where: { status: { in: [ClaimStatus.APPROVED, ClaimStatus.REIMBURSED] } },
        _sum: { amount: true },
      });

      // 8. Pending Claims
      const pendingClaimsTotal = await prisma.expenseClaim.aggregate({
        where: { status: ClaimStatus.PENDING },
        _sum: { amount: true },
      });

      // 9. Pending Verifications (Student ID applications + Volunteer applications)
      const [pendingStudentsCount, pendingVolunteersCount] = await Promise.all([
        prisma.studentVerificationApplication.count({ where: { status: 'PENDING' } }),
        prisma.volunteerApplication.count({ where: { status: 'PENDING' } }),
      ]);
      const pendingVerifications = pendingStudentsCount + pendingVolunteersCount;

      // 10. Registered Accounts
      const registeredUsersCount = await prisma.user.count({
        where: { deletedAt: null },
      });

      const duesRevenue = Number(membershipTotal._sum.amount || 0);
      const ticketRevenue = Number(ticketTotal._sum.amount || 0);
      const merchRevenue = Number(merchTotal._sum.amount || 0);
      const fundraisingRevenue = Number(fundraisingTotal._sum.amount || 0);
      const sponsorRevenue = Number(sponsorTotal._sum.contributionAmount || 0);
      const manualRevenue = Number(adjustmentsTotal._sum.amount || 0);

      const totalRevenue =
        duesRevenue + ticketRevenue + merchRevenue + fundraisingRevenue + sponsorRevenue + manualRevenue;
      const totalExpenses = Number(expensesTotal._sum.amount || 0);
      const availableBalance = totalRevenue - totalExpenses;
      const pendingReimbursements = Number(pendingClaimsTotal._sum.amount || 0);

      // Business Rule: If expense > revenue show alert and suggest fundraising!
      const isDeficit = totalExpenses > totalRevenue;
      const deficitAlert = isDeficit
        ? 'Alert: Club expenses exceed total revenue! Arrange fundraising events to balance club finances.'
        : null;

      return {
        totalRevenue,
        totalExpenses,
        availableBalance,
        treasuryBalance: availableBalance,
        pendingReimbursements,
        pendingVerifications,
        registeredUsersCount,
        revenueBreakdown: {
          membershipDues: duesRevenue,
          ticketSales: ticketRevenue,
          merchandise: merchRevenue,
          fundraising: fundraisingRevenue,
          sponsorships: sponsorRevenue,
          otherIncome: manualRevenue,
        },
        isDeficit,
        deficitAlert,
      };
    });
  }

  async listClaims(status?: ClaimStatus, userId?: string, eventId?: string) {
    return prisma.expenseClaim.findMany({
      where: {
        status: status ? status : undefined,
        userId: userId ? userId : undefined,
        eventId: eventId ? eventId : undefined,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, title: true } },
        budget: { select: { id: true, title: true } },
        receipts: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Membership Dues & Reconciliation
  async getMembershipDues(status?: PaymentStatus) {
    const where: any = { type: PaymentType.MEMBERSHIP };
    if (status) where.status = status;

    const transactions = await prisma.paymentTransaction.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const capturedTotal = await prisma.paymentTransaction.aggregate({
      where: { type: PaymentType.MEMBERSHIP, status: PaymentStatus.CAPTURED },
      _sum: { amount: true },
    });

    const pendingCount = await prisma.paymentTransaction.count({
      where: { type: PaymentType.MEMBERSHIP, status: PaymentStatus.CREATED },
    });

    const failedCount = await prisma.paymentTransaction.count({
      where: { type: PaymentType.MEMBERSHIP, status: PaymentStatus.FAILED },
    });

    return {
      totalCollected: Number(capturedTotal._sum.amount || 0),
      pendingCount,
      failedCount,
      transactions,
    };
  }

  // Event Revenue & Sponsorship Reconciliation
  async getEventRevenue(eventId?: string) {
    if (eventId) {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          sponsors: true,
          bookings: {
            include: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
          _count: { select: { tickets: true } },
        },
      });
      if (!event) throw new NotFoundError('Event not found');

      const totalRevenue = event.bookings
        .filter((b) => b.status === 'CONFIRMED')
        .reduce((sum, b) => sum + Number(b.totalAmount), 0);

      const sponsorTotal = event.sponsors.reduce(
        (sum, s) => sum + Number(s.contributionAmount),
        0
      );

      return {
        event: {
          id: event.id,
          title: event.title,
          ticketPrice: Number(event.ticketPrice),
          accessType: event.accessType,
          totalTicketsSold: event._count.tickets,
          ticketRevenue: totalRevenue,
          sponsorRevenue: sponsorTotal,
          totalEventIncome: totalRevenue + sponsorTotal,
        },
        sponsors: event.sponsors,
        bookings: event.bookings,
      };
    }

    const events = await prisma.event.findMany({
      include: {
        sponsors: true,
        bookings: { where: { status: 'CONFIRMED' } },
        _count: { select: { tickets: true } },
      },
      orderBy: { startDate: 'desc' },
    });

    return events.map((ev) => {
      const ticketRevenue = ev.bookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);
      const sponsorRevenue = ev.sponsors.reduce((sum, s) => sum + Number(s.contributionAmount), 0);
      return {
        id: ev.id,
        title: ev.title,
        startDate: ev.startDate,
        ticketPrice: Number(ev.ticketPrice),
        ticketsSold: ev._count.tickets,
        ticketRevenue,
        sponsorRevenue,
        totalIncome: ticketRevenue + sponsorRevenue,
        sponsors: ev.sponsors.map((s) => ({
          id: s.id,
          name: s.name,
          amount: Number(s.contributionAmount),
          receiptNumber: s.receiptNumber,
          notes: s.notes,
        })),
      };
    });
  }

  // Fundraising Financials
  async getFundraisingFinancials(campaignId?: string) {
    const campaigns = await prisma.fundraisingCampaign.findMany({
      where: campaignId ? { id: campaignId } : undefined,
      include: {
        contributions: {
          include: { collector: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { contributions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return campaigns.map((c) => ({
      id: c.id,
      title: c.title,
      targetAmount: Number(c.targetAmount),
      collectedAmount: Number(c.collectedAmount),
      contributionsCount: c._count.contributions,
      progressPercentage:
        Number(c.targetAmount) > 0
          ? Math.min(100, Math.round((Number(c.collectedAmount) / Number(c.targetAmount)) * 100))
          : 0,
      contributions: c.contributions,
    }));
  }

  // Merchandise Revenue Breakdown
  async getMerchandiseRevenue() {
    const captured = await prisma.paymentTransaction.aggregate({
      where: { type: PaymentType.MERCHANDISE, status: PaymentStatus.CAPTURED },
      _sum: { amount: true },
      _count: true,
    });

    const ordersCount = await prisma.merchandiseOrder.count();
    const collectedOrders = await prisma.merchandiseOrder.count({ where: { status: 'COLLECTED' } });
    const pendingOrders = await prisma.merchandiseOrder.count({ where: { status: 'PENDING_PAYMENT' } });

    const recentOrders = await prisma.merchandiseOrder.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { variant: { include: { product: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return {
      totalMerchandiseRevenue: Number(captured._sum.amount || 0),
      totalTransactions: captured._count,
      totalOrders: ordersCount,
      collectedOrders,
      pendingOrders,
      recentOrders,
    };
  }

  // Ledger Transactions (Gateway + Adjustments)
  async getTransactions(filters?: {
    type?: PaymentType;
    status?: PaymentStatus;
    startDate?: Date;
    endDate?: Date;
  }) {
    const where: any = {};
    if (filters?.type) where.type = filters.type;
    if (filters?.status) where.status = filters.status;
    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {
        ...(filters?.startDate && { gte: new Date(filters.startDate) }),
        ...(filters?.endDate && { lte: new Date(filters.endDate) }),
      };
    }

    const gatewayTransactions = await prisma.paymentTransaction.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const manualAdjustments = await prisma.financialAdjustment.findMany({
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return {
      gatewayTransactions,
      manualAdjustments,
    };
  }

  // Financial Audit Logs
  async getFinancialAuditLogs() {
    return prisma.auditLog.findMany({
      where: {
        entityType: {
          in: ['EXPENSE_CLAIM', 'BUDGET', 'FINANCIAL_ADJUSTMENT', 'SPONSOR', 'PAYMENT', 'REFUND'],
        },
      },
      include: {
        actor: { select: { id: true, name: true, email: true, primaryRole: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  // Comprehensive Immutable Financial Reports
  async getFinancialReports(query?: { reportType?: string }) {
    const overview = await this.getFinancialOverview();
    const budgets = await this.listBudgets();
    const eventRevenue = await this.getEventRevenue();
    const merchandiseRevenue = await this.getMerchandiseRevenue();
    const fundraising = await this.getFundraisingFinancials();

    const timestamp = new Date().toISOString();

    return {
      generatedAt: timestamp,
      reportType: query?.reportType || 'SEMESTER_END_FINANCIAL_STATEMENT',
      isImmutable: true,
      executiveSummary: {
        totalRevenue: overview.totalRevenue,
        totalExpenses: overview.totalExpenses,
        netBalance: overview.availableBalance,
        pendingReimbursements: overview.pendingReimbursements,
        isDeficit: overview.isDeficit,
        deficitAlert: overview.deficitAlert,
      },
      revenueBreakdown: overview.revenueBreakdown,
      budgetExecution: budgets.map((b) => ({
        id: b.id,
        title: b.title,
        fiscalYear: b.fiscalYear,
        allocatedAmount: Number(b.allocatedAmount),
        spentAmount: Number(b.spentAmount),
        utilizationPercentage:
          Number(b.allocatedAmount) > 0
            ? Math.round((Number(b.spentAmount) / Number(b.allocatedAmount)) * 100)
            : 0,
      })),
      eventPerformance: eventRevenue,
      merchandiseSummary: {
        totalRevenue: merchandiseRevenue.totalMerchandiseRevenue,
        totalOrders: merchandiseRevenue.totalOrders,
      },
      fundraisingSummary: fundraising,
    };
  }
}

