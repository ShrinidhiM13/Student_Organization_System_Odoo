import { Request, Response } from "express";
import { financeService, FinanceService } from "./finance.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class FinanceController {
  private service: FinanceService;

  constructor(service = financeService) {
    this.service = service;
  }

  public recordTransaction = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const transaction = await this.service.recordTransaction(
      req.body,
      req.user?.id
    );
    sendSuccess(res, transaction, HttpStatus.CREATED);
  };

  public listTransactions = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const result = await this.service.getTransactions(req.query as any);
    sendSuccess(res, result, HttpStatus.OK);
  };

  public getSummary = async (_req: Request, res: Response): Promise<void> => {
    const summary = await this.service.getFinanceSummary();
    sendSuccess(res, summary, HttpStatus.OK);
  };

  public listPayments = async (req: Request, res: Response): Promise<void> => {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
    const result = await this.service.getPayments(page, limit);
    sendSuccess(res, result, HttpStatus.OK);
  };
}

export const financeController = new FinanceController();
