import { prisma } from "../../infrastructure/database/prisma.client";
import {
  CreateExpenseInput,
  RejectExpenseInput,
  QueryExpenseInput,
} from "./expenses.schema";
import { NotFoundError } from "../../shared/errors/not-found-error";
import { BadRequestError } from "../../shared/errors/bad-request-error";
import { ForbiddenError } from "../../shared/errors/forbidden-error";
import { Prisma } from "@prisma/client";

export class ExpensesService {
  public async submitExpense(userId: string, data: CreateExpenseInput) {
    return prisma.expense.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        amount: new Prisma.Decimal(data.amount),
        receiptUrl: data.receiptUrl,
        requestedByUserId: userId,
        status: "PENDING",
        receipts: data.receiptUrl
          ? {
              create: [
                {
                  fileUrl: data.receiptUrl,
                  fileName: "Receipt",
                },
              ],
            }
          : undefined,
      },
      include: {
        receipts: true,
      },
    });
  }

  public async getExpenses(
    userId: string,
    isStaff: boolean,
    query: QueryExpenseInput
  ) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ExpenseWhereInput = {};

    if (!isStaff) {
      where.requestedByUserId = userId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.category) {
      where.category = query.category;
    }

    const [items, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          requestedBy: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.expense.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public async getExpenseById(id: string, userId: string, isStaff: boolean) {
    const expense = await prisma.expense.findUnique({
      where: { id },
      include: {
        requestedBy: { select: { id: true, name: true, email: true } },
      },
    });

    if (!expense) {
      throw new NotFoundError("Expense not found");
    }

    if (!isStaff && expense.requestedByUserId !== userId) {
      throw new ForbiddenError("You do not have permission to view this expense");
    }

    return expense;
  }

  public async approveExpense(id: string, approverUserId: string) {
    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense) {
      throw new NotFoundError("Expense not found");
    }

    if (expense.status !== "PENDING") {
      throw new BadRequestError(`Cannot approve an expense with status '${expense.status}'`);
    }

    // Crucial rule: Self-approval is strictly forbidden
    if (expense.requestedByUserId === approverUserId) {
      throw new ForbiddenError("You cannot approve your own expense reimbursement request");
    }

    return prisma.expense.update({
      where: { id },
      data: {
        status: "APPROVED",
        approvedByUserId: approverUserId,
        approvedAt: new Date(),
      },
    });
  }

  public async rejectExpense(
    id: string,
    approverUserId: string,
    data: RejectExpenseInput
  ) {
    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense) {
      throw new NotFoundError("Expense not found");
    }

    if (expense.status !== "PENDING") {
      throw new BadRequestError(`Cannot reject an expense with status '${expense.status}'`);
    }

    return prisma.expense.update({
      where: { id },
      data: {
        status: "REJECTED",
        approvedByUserId: approverUserId,
        approvedAt: new Date(),
        rejectionReason: data.reason,
      },
    });
  }

  public async payExpense(id: string, payerUserId: string) {
    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense) {
      throw new NotFoundError("Expense not found");
    }

    if (expense.status !== "APPROVED") {
      throw new BadRequestError(
        `Only approved expenses can be paid. Current status: '${expense.status}'`
      );
    }

    return prisma.$transaction(async (tx) => {
      const updatedExpense = await tx.expense.update({
        where: { id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          paidByUserId: payerUserId,
        },
      });

      const txNumber = `TX-${Date.now().toString().slice(-6)}${Math.floor(
        100 + Math.random() * 900
      )}`;

      await tx.financialTransaction.create({
        data: {
          transactionNumber: txNumber,
          type: "EXPENSE",
          category: "EVENT_EXPENSE",
          amount: expense.amount,
          description: `Reimbursement paid for: ${expense.title}`,
          referenceType: "EXPENSE",
          referenceId: expense.id,
          recordedByUserId: payerUserId,
        },
      });

      return updatedExpense;
    });
  }
}

export const expensesService = new ExpensesService();
