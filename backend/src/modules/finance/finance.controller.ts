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
      const claim = await service.submitExpenseClaim({
        userId: req.user!.id,
        eventId: req.body.eventId,
        budgetId: req.body.budgetId,
        category: req.body.category,
        amount: Number(req.body.amount),
        description: req.body.description,
        receipts: req.body.receipts,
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
      const claims = await service.listClaims(status, myOnly ? req.user!.id : undefined);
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
      return sendSuccess({ res, statusCode: 201, data: sponsor, message: 'Sponsor recorded' });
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
}
