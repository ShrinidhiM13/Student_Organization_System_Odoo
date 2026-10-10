"use client";

import React, { useState } from "react";
import { ExpenseItem } from "@/types";
import { MOCK_EXPENSES } from "@/lib/mocks/expenses.mock";
import { ReceiptScannerModal } from "@/components/special-features/ReceiptScannerModal";
import { DuplicateWarningAlert } from "@/components/special-features/DuplicateWarningAlert";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { useAuth } from "@/lib/context/AuthContext";
import {
  Receipt,
  Plus,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  Clock,
  Eye,
  ExternalLink,
} from "lucide-react";

export default function ReceiptToBooksPage() {
  const { currentRole } = useAuth();
  const [expenses, setExpenses] = useState<ExpenseItem[]>(MOCK_EXPENSES);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REIMBURSED">("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleAddExpense = (newExp: Partial<ExpenseItem>) => {
    setExpenses([newExp as ExpenseItem, ...expenses]);
    setToastMessage(`Expense submitted for ${newExp.merchantName} ($${newExp.amount}). Ready for treasurer review.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleApprove = (id: string) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              status: "APPROVED",
              reviewedBy: "Alex Chen (Treasurer)",
              reviewedAt: new Date().toISOString(),
              ledgerEntryId: `LED-${Math.floor(420 + Math.random() * 50)}`,
            }
          : e
      )
    );
    setToastMessage(`Expense #${id} approved! Automatically posted to Financial Ledger.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleReject = (id: string) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              status: "REJECTED",
              rejectionReason: "Duplicate itemized receipt confirmed by volunteer.",
              reviewedBy: "Alex Chen (Treasurer)",
              reviewedAt: new Date().toISOString(),
            }
          : e
      )
    );
    setToastMessage(`Expense #${id} rejected.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filteredExpenses = expenses.filter((e) => {
    if (filter === "PENDING") return e.status === "PENDING_REVIEW";
    if (filter === "APPROVED") return e.status === "APPROVED";
    if (filter === "REIMBURSED") return e.status === "REIMBURSED";
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900">
              Special Feature 2
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Automated Financial Audit
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Receipt-to-Books Station
          </h1>
          <p className="text-xs text-slate-600">
            OCR receipt ingestion, duplicate similarity detection, and one-click double-entry ledger integration.
          </p>
        </div>

        <button
          onClick={() => setScannerOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Snap / Upload Receipt</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {(["ALL", "PENDING", "APPROVED", "REIMBURSED"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filter === tab
                ? "bg-[#102B4C] text-[#D8F36A] shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab === "ALL" ? "All Receipts" : tab.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Expense List */}
      <div className="space-y-4">
        {filteredExpenses.map((expense) => {
          const isPending = expense.status === "PENDING_REVIEW";
          const hasDuplicateWarning = !!expense.duplicateWarning;

          return (
            <div
              key={expense.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 hover:border-slate-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#EAF4FF] text-[#0879E8] flex items-center justify-center flex-shrink-0 border border-blue-200">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-400">
                        #{expense.id}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {expense.category}
                      </span>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        expense.status === "PENDING_REVIEW"
                          ? "bg-amber-100 text-amber-900"
                          : expense.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-900"
                          : expense.status === "REIMBURSED"
                          ? "bg-blue-100 text-blue-900"
                          : "bg-red-100 text-red-900"
                      }`}>
                        {expense.status.replace("_", " ")}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-[#102B4C] mt-1">
                      {expense.merchantName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Submitted by {expense.submittedBy.name} ({expense.submittedBy.role}) on {formatDate(expense.submittedAt)}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xl font-black text-slate-900">
                    {formatCurrency(expense.amount)}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Tax: {formatCurrency(expense.taxAmount)} • Date: {formatDate(expense.transactionDate)}
                  </div>
                </div>
              </div>

              {/* Duplicate Warning Banner */}
              {hasDuplicateWarning && expense.duplicateWarning && (
                <DuplicateWarningAlert warning={expense.duplicateWarning} />
              )}

              {/* Linked Meta and Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 text-xs text-slate-600">
                <div>
                  <span className="font-bold text-slate-400 block text-[10px] uppercase">Budget Line</span>
                  <span>{expense.budgetCategory}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 block text-[10px] uppercase">Linked Activity</span>
                  <span>{expense.linkedEventTitle || "General Operations"}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 block text-[10px] uppercase">Ledger Reference</span>
                  <span className="font-mono font-bold text-[#0879E8]">{expense.ledgerEntryId || "Pending Approval"}</span>
                </div>
              </div>

              {expense.notes && (
                <p className="text-xs text-slate-600 italic">
                  Note: "{expense.notes}"
                </p>
              )}

              {/* Treasurer Review Action Controls */}
              {isPending && (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleReject(expense.id)}
                    className="px-3.5 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold transition-colors"
                  >
                    Reject Claim
                  </button>
                  <button
                    onClick={() => handleApprove(expense.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve & Post to Ledger</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Scanner Modal */}
      <ReceiptScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onSubmitExpense={handleAddExpense}
      />
    </div>
  );
}
