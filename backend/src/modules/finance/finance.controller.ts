import { Request, Response, NextFunction } from 'express';
import { FinanceService } from './finance.service';
import { sendSuccess } from '../../shared/utils/response';
import { ClaimStatus } from '@prisma/client';

const service = new FinanceService();

export class FinanceController {
  async parseOcr(req: Request, res: Response, next: NextFunction) {
    try {
      const { fileUrl, rawText } = req.body;
      const result = await service.parseReceiptOcr(fileUrl, rawText);
      return sendSuccess({ res, data: result, message: 'Receipt scanned & parsed' });
    } catch (err) {
      return next(err);
    }
  }

  async submitClaim(req: Request, res: Response, next: NextFunction) {
    try {
      const rawReceipts = req.body.receipts || [];
      if (req.body.receiptUrl && rawReceipts.length === 0) {
        rawReceipts.push({
          fileUrl: req.body.receiptUrl,
          extractedAmount: Number(req.body.amount),
        });
      }
      const claim = await service.submitExpenseClaim({
        userId: req.user!.id,
        eventId: req.body.eventId,
        budgetId: req.body.budgetId,
        category: req.body.category,
        amount: Number(req.body.amount),
        description: req.body.description,
        receipts: rawReceipts,
      });
      return sendSuccess({ res, statusCode: 201, data: claim, message: 'Expense claim submitted' });
    } catch (err) {
      return next(err);
    }
  }

  async reviewClaim(req: Request, res: Response, next: NextFunction) {
    try {
      const decision = (req.body.decision === 'APPROVE' || req.body.status === 'APPROVED'
        ? 'APPROVED'
        : req.body.decision === 'REJECT' || req.body.status === 'REJECTED'
        ? 'REJECTED'
        : (req.body.decision || req.body.status)) as 'APPROVED' | 'REJECTED' | 'CORRECTION_REQUESTED';
      const result = await service.reviewExpenseClaim({
        claimId: req.params.id as string,
        decision,
        rejectionReason: req.body.rejectionReason || req.body.reason,
        treasurerId: req.user!.id,
      });
      return sendSuccess({ res, data: result, message: `Claim ${decision ? decision.toLowerCase() : 'reviewed'}` });
    } catch (err) {
      return next(err);
    }
  }

  async markReimbursed(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.markReimbursed(
        req.params.id as string,
        req.body.reimbursementRef,
        req.user!.id
      );
      return sendSuccess({ res, data: result, message: 'Reimbursement recorded' });
    } catch (err) {
      return next(err);
    }
  }

  async getOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const overview = await service.getFinancialOverview();
      return sendSuccess({ res, data: overview, message: 'Financial overview calculated' });
    } catch (err) {
      return next(err);
    }
  }

  async listClaims(req: Request, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as ClaimStatus | undefined;
      const myOnly = req.query.my === 'true';
      const eventId = req.query.eventId as string | undefined;
      const claims = await service.listClaims(status, myOnly ? req.user!.id : undefined, eventId);
      return sendSuccess({ res, data: claims, message: 'Expense claims retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createBudget(req: Request, res: Response, next: NextFunction) {
    try {
      const budget = await service.createBudget({
        ...req.body,
        createdById: req.user!.id,
      });
      return sendSuccess({ res, statusCode: 201, data: budget, message: 'Budget created' });
    } catch (err) {
      return next(err);
    }
  }

  async updateBudget(req: Request, res: Response, next: NextFunction) {
    try {
      const budget = await service.updateBudget(req.params.id as string, req.body, req.user!.id);
      return sendSuccess({ res, data: budget, message: 'Budget updated successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async deleteBudget(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.deleteBudget(req.params.id as string, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Budget deleted successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async listBudgets(req: Request, res: Response, next: NextFunction) {
    try {
      const budgets = await service.listBudgets();
      return sendSuccess({ res, data: budgets, message: 'Budgets retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async createSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const sponsor = await service.createSponsor({
        ...req.body,
        createdById: req.user!.id,
      });
      return sendSuccess({ res, statusCode: 201, data: sponsor, message: 'Sponsor recorded with receipt' });
    } catch (err) {
      return next(err);
    }
  }

  async listSponsors(req: Request, res: Response, next: NextFunction) {
    try {
      const eventId = req.query.eventId as string | undefined;
      const sponsors = await service.listSponsors(eventId);
      return sendSuccess({ res, data: sponsors, message: 'Sponsors retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async updateSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const sponsor = await service.updateSponsor(req.params.id as string, req.body, req.user!.id);
      return sendSuccess({ res, data: sponsor, message: 'Sponsor record updated successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async deleteSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await service.deleteSponsor(req.params.id as string, req.user!.id);
      return sendSuccess({ res, data: result, message: 'Sponsor record deleted successfully' });
    } catch (err) {
      return next(err);
    }
  }

  async recordManualIncome(req: Request, res: Response, next: NextFunction) {
    try {
      const adjustment = await service.recordManualIncome({
        ...req.body,
        createdById: req.user!.id,
      });
      return sendSuccess({ res, statusCode: 201, data: adjustment, message: 'Manual income recorded' });
    } catch (err) {
      return next(err);
    }
  }

  async getMembershipDues(req: Request, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as any;
      const dues = await service.getMembershipDues(status);
      return sendSuccess({ res, data: dues, message: 'Membership dues retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getEventRevenue(req: Request, res: Response, next: NextFunction) {
    try {
      const eventId = (req.query.eventId || req.params.eventId) as string | undefined;
      const revenue = await service.getEventRevenue(eventId);
      return sendSuccess({ res, data: revenue, message: 'Event revenue retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getFundraisingFinancials(req: Request, res: Response, next: NextFunction) {
    try {
      const campaignId = req.query.campaignId as string | undefined;
      const financials = await service.getFundraisingFinancials(campaignId);
      return sendSuccess({ res, data: financials, message: 'Fundraising financials retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getMerchandiseRevenue(req: Request, res: Response, next: NextFunction) {
    try {
      const merch = await service.getMerchandiseRevenue();
      return sendSuccess({ res, data: merch, message: 'Merchandise revenue retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getTransactions(req: Request, res: Response, next: NextFunction) {
    try {
      const transactions = await service.getTransactions({
        type: req.query.type as any,
        status: req.query.status as any,
        startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
        endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      });
      return sendSuccess({ res, data: transactions, message: 'Ledger transactions retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getFinancialAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const logs = await service.getFinancialAuditLogs();
      return sendSuccess({ res, data: logs, message: 'Financial audit logs retrieved' });
    } catch (err) {
      return next(err);
    }
  }

  async getFinancialReports(req: Request, res: Response, next: NextFunction) {
    try {
      const reportType = req.query.reportType as string | undefined;
      const report = await service.getFinancialReports({ reportType });
      return sendSuccess({ res, data: report, message: 'Immutable financial report generated' });
    } catch (err) {
      return next(err);
    }
  }
}

