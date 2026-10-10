import { prisma } from "../../infrastructure/database/prisma.client";
import { CreateTransactionInput, QueryTransactionInput } from "./finance.schema";
import { Prisma } from "@prisma/client";

export class FinanceService {
  public async recordTransaction(
    data: CreateTransactionInput,
    recordedByUserId?: string
  ) {
    const transactionNumber = `TX-${Date.now().toString().slice(-6)}${Math.floor(
      100 + Math.random() * 900
    )}`;

    return prisma.financialTransaction.create({
      data: {
        transactionNumber,
        type: data.type,
        category: data.category,
        amount: new Prisma.Decimal(data.amount),
        description: data.description,
        referenceType: data.referenceType,
        referenceId: data.referenceId,
        date: data.date ? new Date(data.date) : new Date(),
        recordedBy: recordedByUserId,
      },
    });
  }

  public async getTransactions(query: QueryTransactionInput) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.FinancialTransactionWhereInput = {};

    if (query.type) {
      where.type = query.type;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) {
        where.date.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.date.lte = new Date(query.endDate);
      }
    }

    const [items, total] = await Promise.all([
      prisma.financialTransaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: "desc" },
      }),
      prisma.financialTransaction.count({ where }),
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

  public async getFinanceSummary() {
    const [incomeGroup, expenseGroup, categories] = await Promise.all([
      prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: { type: "INCOME" },
      }),
      prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: { type: "EXPENSE" },
      }),
      prisma.financialTransaction.groupBy({
        by: ["type", "category"],
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    const totalIncome = Number(incomeGroup._sum.amount || 0);
    const totalExpense = Number(expenseGroup._sum.amount || 0);
    const netBalance = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      netBalance,
      breakdown: categories.map((c: any) => ({
        type: c.type,
        category: c.category,
        amount: Number(c._sum.amount || 0),
        count: c._count,
      })),
    };
  }

  public async getPayments(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.payment.count(),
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
}

export const financeService = new FinanceService();
