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
  Edit,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

export default function ReceiptToBooksPage() {
  const { currentRole } = useAuth();

  const canManage =
    currentRole === "ADMIN" || currentRole === "PRESIDENT" || currentRole === "TREASURER";
  const canDelete = currentRole === "ADMIN" || currentRole === "TREASURER";

  const [expenses, setExpenses] = useState<ExpenseItem[]>(MOCK_EXPENSES);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REIMBURSED">("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit Expense State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [expenseForm, setExpenseForm] = useState<{
    merchantName: string;
    amount: number;
    category: ExpenseItem["category"];
    budgetCategory: string;
    notes: string;
  }>({
    merchantName: "",
    amount: 0,
    category: "Supplies",
    budgetCategory: "OPERATING",
    notes: "",
  });

  // Delete Expense State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingExpense, setDeletingExpense] = useState<ExpenseItem | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleAddExpense = (newExp: Partial<ExpenseItem>) => {
    setExpenses([newExp as ExpenseItem, ...expenses]);
    showToast(`Expense submitted for ${newExp.merchantName} (${formatCurrency(newExp.amount || 0)}). Ready for treasurer review.`);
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
    showToast(`Expense #${id} approved! Automatically posted to Financial Ledger.`);
  };

  const handleReject = (id: string) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              status: "REJECTED",
              rejectionReason: "Duplicate itemized receipt confirmed by reviewer.",
              reviewedBy: "Alex Chen (Treasurer)",
              reviewedAt: new Date().toISOString(),
            }
          : e
      )
    );
    showToast(`Expense #${id} rejected.`);
  };

  const openEditModal = (expense: ExpenseItem) => {
    setEditingExpense(expense);
    setExpenseForm({
      merchantName: expense.merchantName,
      amount: expense.amount,
      category: expense.category,
      budgetCategory: expense.budgetCategory || "OPERATING",
      notes: expense.notes || "",
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense) return;

    setExpenses((prev) =>
      prev.map((item) =>
        item.id === editingExpense.id
          ? {
              ...item,
              merchantName: expenseForm.merchantName,
              amount: expenseForm.amount,
              category: expenseForm.category,
              budgetCategory: expenseForm.budgetCategory,
              notes: expenseForm.notes,
            }
          : item
      )
    );
    setEditModalOpen(false);
    showToast(`Expense #${editingExpense.id} updated successfully.`);
  };

  const openDeleteDialog = (expense: ExpenseItem) => {
    setDeletingExpense(expense);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingExpense) return;
    setExpenses((prev) => prev.filter((item) => item.id !== deletingExpense.id));
    setDeleteDialogOpen(false);
    showToast(`Expense claim #${deletingExpense.id} deleted.`);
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

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="text-left sm:text-right">
                    <div className="text-xl font-black text-slate-900">
                      {formatCurrency(expense.amount)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Tax: {formatCurrency(expense.taxAmount)} • Date: {formatDate(expense.transactionDate)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pl-3 border-l border-slate-100">
                    {canManage && (
                      <button
                        onClick={() => openEditModal(expense)}
                        title="Edit Expense Claim"
                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => openDeleteDialog(expense)}
                        title="Delete Claim"
                        className="p-2 rounded-xl border border-slate-200 hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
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
              {isPending && canManage && (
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

      {/* Modal: Edit Expense */}
      {editModalOpen && editingExpense && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#102B4C] flex items-center gap-2">
                <Edit className="w-4 h-4 text-[#0879E8]" />
                <span>Edit Expense Claim #{editingExpense.id}</span>
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Merchant / Vendor Name</label>
                <input
                  type="text"
                  required
                  value={expenseForm.merchantName}
                  onChange={(e) => setExpenseForm({ ...expenseForm, merchantName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Claim Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Expense Category</label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value as ExpenseItem["category"] })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                  >
                    <option value="Supplies">Supplies</option>
                    <option value="Catering">Catering</option>
                    <option value="Venue">Venue</option>
                    <option value="Decorations">Decorations</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Budget Allocation Line</label>
                <select
                  value={expenseForm.budgetCategory}
                  onChange={(e) => setExpenseForm({ ...expenseForm, budgetCategory: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                >
                  <option value="OPERATING">Operating Expenses</option>
                  <option value="EVENT_LOGISTICS">Event Logistics</option>
                  <option value="MARKETING">Marketing & Outreach</option>
                  <option value="EQUIPMENT">Equipment & Supplies</option>
                  <option value="REFRESHMENTS">Refreshments & Catering</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Audit Notes</label>
                <textarea
                  rows={2}
                  value={expenseForm.notes}
                  onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#0879E8]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0879E8] hover:bg-[#025ec4] rounded-xl shadow-md transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog: Delete Expense */}
      {deleteDialogOpen && deletingExpense && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Delete Receipt Claim?</h3>
            <p className="text-xs text-slate-600 mb-6">
              Are you sure you want to delete claim <strong>#{deletingExpense.id}</strong> from {deletingExpense.merchantName} ({formatCurrency(deletingExpense.amount)})?
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all"
              >
                Delete Claim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
