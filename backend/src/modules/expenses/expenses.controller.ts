import { Request, Response } from "express";
import { expensesService, ExpensesService } from "./expenses.service";
import { sendSuccess } from "../../shared/utils/response.util";
import { HttpStatus } from "../../shared/constants/http-status.constants";

export class ExpensesController {
  private service: ExpensesService;

  constructor(service = expensesService) {
    this.service = service;
  }

  public submit = async (req: Request, res: Response): Promise<void> => {
    const expense = await this.service.submitExpense(req.user!.id, req.body);
    sendSuccess(res, expense, HttpStatus.CREATED);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const userRoles = req.user?.roles || [];
    const isStaff =
      userRoles.includes("ADMIN") ||
      userRoles.includes("PRESIDENT") ||
      userRoles.includes("TREASURER");

    const result = await this.service.getExpenses(
      req.user!.id,
      isStaff,
      req.query as any
    );
    sendSuccess(res, result, HttpStatus.OK);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const userRoles = req.user?.roles || [];
    const isStaff =
      userRoles.includes("ADMIN") ||
      userRoles.includes("PRESIDENT") ||
      userRoles.includes("TREASURER");

    const expense = await this.service.getExpenseById(
      req.params.id,
      req.user!.id,
      isStaff
    );
    sendSuccess(res, expense, HttpStatus.OK);
  };

  public approve = async (req: Request, res: Response): Promise<void> => {
    const expense = await this.service.approveExpense(
      req.params.id,
      req.user!.id
    );
    sendSuccess(res, expense, HttpStatus.OK);
  };

  public reject = async (req: Request, res: Response): Promise<void> => {
    const expense = await this.service.rejectExpense(
      req.params.id,
      req.user!.id,
      req.body
    );
    sendSuccess(res, expense, HttpStatus.OK);
  };

  public pay = async (req: Request, res: Response): Promise<void> => {
    const expense = await this.service.payExpense(
      req.params.id,
      req.user!.id
    );
    sendSuccess(res, expense, HttpStatus.OK);
  };
}

export const expensesController = new ExpensesController();
