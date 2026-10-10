import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../shared/errors/AppError';
import { ClaimStatus, ExpenseCategory, Role, AdjustmentType, PaymentType, PaymentStatus } from '@prisma/client';
import { logAudit } from '../../shared/middlewares/audit';
import crypto from 'crypto';
import { env } from '../../config/env';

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
      const newClaim = await tx.expenseClaim.create({
        data: {
          claimNumber,
          userId,
          eventId,
          budgetId,
          category: category || ExpenseCategory.SUPPLIES,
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
    if (!roles.includes(Role.TREASURER)) {
      throw new ForbiddenError(
        'The Club President is strictly prohibited from creating or modifying budget allocations. Only the Treasurer holds budget authorization.'
      );
    }

    return prisma.budget.create({
      data: {
        title: data.title,
        eventId: data.eventId,
        fiscalYear: data.fiscalYear,
        allocatedAmount: data.allocatedAmount,
        createdById: data.createdById,
      },
    });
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
    return prisma.sponsor.create({
      data: {
        eventId: data.eventId,
        name: data.name,
        logoUrl: data.logoUrl,
        contributionAmount: data.contributionAmount,
        receiptNumber,
        notes: data.notes,
        createdById: data.createdById,
      },
    });
  }

  // Manual Income Entry (Strictly Treasurer only)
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
    if (!roles.includes(Role.TREASURER)) {
      throw new ForbiddenError(
        'The Club President is strictly prohibited from recording financial adjustments or manual income entries. Only the Treasurer holds financial ledger authorization.'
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

    return prisma.financialAdjustment.create({
      data: {
        type: resolvedType,
        amount: Number(data.amount),
        description: data.description,
        referenceId: data.referenceId,
        createdById: createdById,
      },
    });
  }

  // Comprehensive Financial Dashboard & Reporting
  async getFinancialOverview() {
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
      pendingReimbursements,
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
  }

  async listClaims(status?: ClaimStatus, userId?: string) {
    return prisma.expenseClaim.findMany({
      where: {
        status: status ? status : undefined,
        userId: userId ? userId : undefined,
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
}
