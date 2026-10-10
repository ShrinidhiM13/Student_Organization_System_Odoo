import { LedgerEntry } from "@/types";
export type { LedgerEntry };

export const MOCK_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: "LED-410",
    date: "2026-10-09",
    type: "INCOME",
    category: "Ticket Sales",
    description: "Spring Gala 2026 - Online Ticket Sales Batch #4",
    amount: 1450.00,
    referenceId: "evt-gala-2026",
  },
  {
    id: "LED-409",
    date: "2026-10-08",
    type: "INCOME",
    category: "Membership Dues",
    description: "Annual Student Membership Dues (18 new registrations)",
    amount: 540.00,
  },
  {
    id: "LED-408",
    date: "2026-10-06",
    type: "INCOME",
    category: "Merchandise",
    description: "Online Merch Store - 12x Varsity Hoodies",
    amount: 420.00,
    referenceId: "merch-01",
  },
  {
    id: "LED-407",
    date: "2026-10-05",
    type: "EXPENSE",
    category: "Volunteer Reimbursement",
    description: "Reimbursement to Marcus Thorne (Costco Refreshments EXP-889)",
    amount: -320.50,
    referenceId: "EXP-889",
  },
  {
    id: "LED-406",
    date: "2026-10-04",
    type: "EXPENSE",
    category: "Operations",
    description: "Reimbursement to Maya Lin (Apex Audio Gala Sound Deposit EXP-903)",
    amount: -850.00,
    referenceId: "EXP-903",
  },
  {
    id: "LED-405",
    date: "2026-10-01",
    type: "INCOME",
    category: "Fundraiser",
    description: "Harvest Festival Bake Sale - Online Pre-orders",
    amount: 680.00,
    referenceId: "fund-bakesale",
  },
];

export interface FinancialSummary {
  currentCashBalance: number;
  totalIncomeYTD: number;
  totalExpensesYTD: number;
  duesCollected: number;
  ticketSalesTotal: number;
  merchSalesTotal: number;
  reimbursementsProcessed: number;
}

export const MOCK_FINANCIAL_SUMMARY: FinancialSummary = {
  currentCashBalance: 12480.50,
  totalIncomeYTD: 18620.00,
  totalExpensesYTD: 6139.50,
  duesCollected: 4860.00,
  ticketSalesTotal: 9420.00,
  merchSalesTotal: 2840.00,
  reimbursementsProcessed: 3240.50,
};
