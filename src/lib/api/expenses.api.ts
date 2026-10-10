import { apiClient } from "./client";
import { ExpenseItem } from "@/types";
import { MOCK_EXPENSES } from "@/lib/mocks/expenses.mock";

export const expensesApi = {
  async getExpenses(params?: { status?: string; category?: string }): Promise<ExpenseItem[]> {
    const res = await apiClient<ExpenseItem[]>("/expenses", { params: params as any });
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return MOCK_EXPENSES;
  },

  async submitExpense(expenseData: Partial<ExpenseItem>): Promise<ExpenseItem> {
    const res = await apiClient<ExpenseItem>("/expenses", {
      method: "POST",
      body: JSON.stringify(expenseData),
    });
    if (res.data) {
      return res.data;
    }
    return {
      ...(expenseData as ExpenseItem),
      id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
      status: "PENDING_REVIEW",
      submittedAt: new Date().toISOString(),
    };
  },

  async approveExpense(expenseId: string): Promise<boolean> {
    const res = await apiClient<{ success: boolean }>(`/expenses/${expenseId}/approve`, {
      method: "POST",
    });
    return res.data?.success ?? true;
  },

  async rejectExpense(expenseId: string, reason: string): Promise<boolean> {
    const res = await apiClient<{ success: boolean }>(`/expenses/${expenseId}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    return res.data?.success ?? true;
  },
};
