import { apiClient } from "./client";
import { LedgerEntry } from "@/types";
import { MOCK_LEDGER_ENTRIES, MOCK_FINANCIAL_SUMMARY, FinancialSummary } from "@/lib/mocks/ledger.mock";

export const financeApi = {
  async getLedgerEntries(): Promise<LedgerEntry[]> {
    const res = await apiClient<LedgerEntry[]>("/finance/ledger");
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return MOCK_LEDGER_ENTRIES;
  },

  async getFinancialSummary(): Promise<FinancialSummary> {
    const res = await apiClient<FinancialSummary>("/finance/summary");
    if (res.data) {
      return res.data;
    }
    return MOCK_FINANCIAL_SUMMARY;
  },

  async recordEntry(entry: Partial<LedgerEntry>): Promise<LedgerEntry> {
    const res = await apiClient<LedgerEntry>("/finance/entries", {
      method: "POST",
      body: JSON.stringify(entry),
    });
    if (res.data) {
      return res.data;
    }
    return {
      ...(entry as LedgerEntry),
      id: `LED-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split("T")[0],
    };
  },
};
