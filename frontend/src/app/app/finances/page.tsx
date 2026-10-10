"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import {
  MOCK_LEDGER_ENTRIES,
  MOCK_FINANCIAL_SUMMARY,
  LedgerEntry,
} from "@/lib/mocks/ledger.mock";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Search,
  Download,
  PlusCircle,
  Receipt,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  PieChart,
  ShieldCheck,
  Building,
  Edit,
  Trash2,
  AlertTriangle,
} from "lucide-react";

export default function FinancesPage() {
  const { currentRole } = useAuth();
  const [entries, setEntries] = useState<LedgerEntry[]>(MOCK_LEDGER_ENTRIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Role permissions
  const canManageLedger = ["TREASURER", "ADMIN", "PRESIDENT"].includes(currentRole);

  // CRUD State for Edit & Delete
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<LedgerEntry | null>(null);

  // New entry form state
  const [newType, setNewType] = useState<"INCOME" | "EXPENSE">("INCOME");
  const [newCategory, setNewCategory] = useState<string>("Membership Dues");
  const [newAmount, setNewAmount] = useState<string>("");
  const [newDescription, setNewDescription] = useState<string>("");
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [newReferenceId, setNewReferenceId] = useState<string>("");

  // Edit form state
  const [editFormData, setEditFormData] = useState({
    type: "INCOME" as "INCOME" | "EXPENSE",
    category: "Membership Dues",
    amount: "0",
    description: "",
    date: "",
    referenceId: "",
  });

  // Filtering
  const filteredEntries = entries.filter((item) => {
    const matchesSearch =
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.referenceId && item.referenceId.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = selectedType === "ALL" || item.type === selectedType;
    const matchesCategory = selectedCategory === "ALL" || item.category === selectedCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  // Calculate live dynamic balance based on entries
  const dynamicTotalIncome = entries
    .filter((e) => e.type === "INCOME")
    .reduce((sum, e) => sum + e.amount, 0);

  const dynamicTotalExpense = entries
    .filter((e) => e.type === "EXPENSE")
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);

  const dynamicNetBalance = dynamicTotalIncome - dynamicTotalExpense;

  const handleExport = (format: "CSV" | "PDF") => {
    setExportNotice(`Generated ${format} audit export with ${filteredEntries.length} records.`);
    setTimeout(() => setExportNotice(null), 4000);
  };

  // CREATE Ledger Entry
  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(newAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    const finalAmount = newType === "EXPENSE" ? -Math.abs(parsedAmount) : Math.abs(parsedAmount);

    const created: LedgerEntry = {
      id: `LED-${Math.floor(100 + Math.random() * 900)}`,
      date: newDate,
      type: newType,
      category: newCategory as any,
      description: newDescription || "Manual ledger posting",
      amount: finalAmount,
      referenceId: newReferenceId ? newReferenceId.trim() : undefined,
    };

    setEntries([created, ...entries]);
    setIsNewEntryOpen(false);
    setNewAmount("");
    setNewDescription("");
    setNewReferenceId("");
    setExportNotice(`Transaction ${created.id} posted to ledger!`);
    setTimeout(() => setExportNotice(null), 3500);
  };

  // OPEN Edit Modal
  const openEditModal = (entry: LedgerEntry) => {
    setEditingEntry(entry);
    setEditFormData({
      type: entry.type,
      category: entry.category,
      amount: Math.abs(entry.amount).toString(),
      description: entry.description,
      date: entry.date,
      referenceId: entry.referenceId || "",
    });
  };

  // UPDATE Ledger Entry
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;

    const parsedAmount = parseFloat(editFormData.amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    const finalAmount = editFormData.type === "EXPENSE" ? -Math.abs(parsedAmount) : Math.abs(parsedAmount);

    const updated: LedgerEntry = {
      ...editingEntry,
      date: editFormData.date,
      type: editFormData.type,
      category: editFormData.category as any,
      description: editFormData.description,
      amount: finalAmount,
      referenceId: editFormData.referenceId ? editFormData.referenceId.trim() : undefined,
    };

    setEntries(entries.map((item) => (item.id === updated.id ? updated : item)));
    setEditingEntry(null);
    setExportNotice(`Transaction ${updated.id} updated!`);
    setTimeout(() => setExportNotice(null), 3500);
  };

  // DELETE Ledger Entry
  const handleDeleteConfirm = () => {
    if (!entryToDelete) return;
    setEntries(entries.filter((item) => item.id !== entryToDelete.id));
    setExportNotice(`Transaction ${entryToDelete.id} removed from ledger.`);
    setTimeout(() => setExportNotice(null), 3500);
    setEntryToDelete(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Notice */}
      {exportNotice && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold flex items-center gap-2 animate-in fade-in shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900">
              Financial Transparency
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Double-Entry Accounting
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0073E6] border border-blue-200">
              Role: {currentRole}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            General Ledger & Treasury
          </h1>
          <p className="text-xs text-slate-600">
            {canManageLedger
              ? "Full CRUD authorized: Post ledger entries, edit line items, manage audit references, and review balance sheets."
              : "Read-only view of verified student council financial accounts and audit trails."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {canManageLedger && (
            <button
              onClick={() => setIsNewEntryOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0073E6] hover:bg-[#005bb5] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all transform active:scale-95 shadow-blue-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post New Entry</span>
            </button>
          )}

          <Link
            href="/app/receipt-to-books"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#102B4C] hover:bg-[#081b33] text-[#D8F36A] text-xs font-bold shadow-sm transition-colors"
          >
            <Receipt className="w-4 h-4" />
            <span>OCR Receipts →</span>
          </Link>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Net Treasury Balance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Net Balance
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0073E6] flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#102B4C]">
            ₹{dynamicNetBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Operating account (HDFC Student Branch)
          </p>
        </div>

        {/* Total Inflows */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Semester Inflows
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600">
            +₹{dynamicTotalIncome.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Dues, sponsorships & tickets
          </p>
        </div>

        {/* Total Expenses */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Semester Outflows
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#FF786B] flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#FF786B]">
            -₹{dynamicTotalExpense.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Reimbursements & venue operations
          </p>
        </div>
      </div>

      {/* Revenue Stream Breakdown Pill Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#102B4C] uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#0073E6]" />
            Revenue Category Distribution
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">
            Academic Year 2025-2026
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
            <div className="text-[11px] font-bold text-blue-900">Ticket Sales</div>
            <div className="text-base font-extrabold text-[#0073E6] mt-0.5">
              ₹{MOCK_FINANCIAL_SUMMARY.ticketSalesTotal.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-blue-700 font-semibold mt-1">50.6% of income</div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <div className="text-[11px] font-bold text-emerald-900">Membership Dues</div>
            <div className="text-base font-extrabold text-emerald-700 mt-0.5">
              ₹{MOCK_FINANCIAL_SUMMARY.duesCollected.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-emerald-700 font-semibold mt-1">26.1% of income</div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
            <div className="text-[11px] font-bold text-amber-900">Merchandise Store</div>
            <div className="text-base font-extrabold text-amber-800 mt-0.5">
              ₹{MOCK_FINANCIAL_SUMMARY.merchSalesTotal.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-amber-800 font-semibold mt-1">15.3% of income</div>
          </div>

          <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100">
            <div className="text-[11px] font-bold text-rose-900">OCR Reimbursements</div>
            <div className="text-base font-extrabold text-[#FF786B] mt-0.5">
              ₹{MOCK_FINANCIAL_SUMMARY.reimbursementsProcessed.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-rose-800 font-semibold mt-1">52.8% of expenses</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by description, ref code, or LED id..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0073E6] focus:bg-white"
            />
          </div>

          {/* Type Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            {(["ALL", "INCOME", "EXPENSE"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedType === type
                    ? "bg-white text-[#102B4C] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {type === "ALL" ? "All" : type === "INCOME" ? "Inflows" : "Outflows"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0073E6]"
          >
            <option value="ALL">All Categories</option>
            <option value="Membership Dues">Membership Dues</option>
            <option value="Ticket Sales">Ticket Sales</option>
            <option value="Merchandise">Merchandise</option>
            <option value="Fundraiser">Fundraiser</option>
            <option value="Volunteer Reimbursement">Volunteer Reimbursement</option>
            <option value="Operations">Operations</option>
          </select>

          {/* Export Action */}
          <button
            onClick={() => handleExport("CSV")}
            className="flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            onClick={() => handleExport("PDF")}
            className="flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            title="Download PDF statement"
          >
            <FileText className="w-3.5 h-3.5" />
            PDF
          </button>
        </div>
      </div>

      {/* Ledger Table with Full CRUD Columns */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="text-xs font-bold text-slate-600">
            Showing {filteredEntries.length} ledger transactions
          </div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            All transactions cryptographically hash-logged
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Ref ID</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Audit Source</th>
                {canManageLedger && <th className="py-3 px-4 text-center">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {filteredEntries.map((row) => {
                const isIncome = row.type === "INCOME";
                return (
                  <tr key={row.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-500">
                      {row.id}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {row.date}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                          isIncome
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#FF786B]/15 text-[#FF786B]"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3" />
                        )}
                        {isIncome ? "INFLOW" : "OUTFLOW"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#102B4C]">
                        {row.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <div>{row.description}</div>
                      {row.referenceId && (
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                          Ref: {row.referenceId}
                        </div>
                      )}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-black ${
                        isIncome ? "text-emerald-600" : "text-[#FF786B]"
                      }`}
                    >
                      {isIncome ? "+" : "-"}₹
                      {Math.abs(row.amount).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {row.referenceId?.startsWith("EXP") ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          <Receipt className="w-3 h-3" />
                          OCR Approved
                        </span>
                      ) : row.referenceId?.startsWith("evt") ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-[#0073E6] text-[10px] font-bold border border-blue-200">
                          <CreditCard className="w-3 h-3" />
                          Ticketing
                        </span>
                      ) : row.referenceId?.startsWith("merch") ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-200">
                          Merch Store
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium">
                          Treasury Core
                        </span>
                      )}
                    </td>

                    {/* CRUD Actions Column */}
                    {canManageLedger && (
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal(row)}
                            className="p-1 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-[#0073E6] transition-colors"
                            title="Edit Entry"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEntryToDelete(row)}
                            className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                            title="Delete Entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}

              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={canManageLedger ? 8 : 7} className="py-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="font-semibold text-xs">No transactions match your search filter</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE NEW TRANSACTION MODAL */}
      {isNewEntryOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-[#102B4C] flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-[#0073E6]" />
                Post New Ledger Transaction
              </h2>
              <button
                onClick={() => setIsNewEntryOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEntry} className="space-y-4 pt-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Transaction Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                  >
                    <option value="INCOME">INFLOW (Revenue / Dues / Grant)</option>
                    <option value="EXPENSE">OUTFLOW (Expense / Reimbursement)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Posting Date</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Account Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                >
                  <option value="Membership Dues">Membership Dues</option>
                  <option value="Ticket Sales">Ticket Sales</option>
                  <option value="Merchandise">Merchandise</option>
                  <option value="Fundraiser">Fundraiser</option>
                  <option value="Volunteer Reimbursement">Volunteer Reimbursement</option>
                  <option value="Operations">Operations</option>
                  <option value="Grant Funding">Grant Funding</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Amount (₹ INR)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-extrabold focus:border-[#0073E6] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Student Council Grant Allocation"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">External Reference ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. PO-8821, BANK-DEPOSIT-44"
                  value={newReferenceId}
                  onChange={(e) => setNewReferenceId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewEntryOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0073E6] text-white hover:bg-[#005bb5] font-bold shadow-sm shadow-blue-500/20"
                >
                  Post to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TRANSACTION MODAL */}
      {editingEntry && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-[#102B4C] flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#0073E6]" />
                Edit Transaction #{editingEntry.id}
              </h2>
              <button
                onClick={() => setEditingEntry(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 pt-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Transaction Type</label>
                  <select
                    value={editFormData.type}
                    onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                  >
                    <option value="INCOME">INFLOW (Revenue / Dues)</option>
                    <option value="EXPENSE">OUTFLOW (Expense / Reimbursement)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Posting Date</label>
                  <input
                    type="date"
                    required
                    value={editFormData.date}
                    onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Account Category</label>
                <select
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                >
                  <option value="Membership Dues">Membership Dues</option>
                  <option value="Ticket Sales">Ticket Sales</option>
                  <option value="Merchandise">Merchandise</option>
                  <option value="Fundraiser">Fundraiser</option>
                  <option value="Volunteer Reimbursement">Volunteer Reimbursement</option>
                  <option value="Operations">Operations</option>
                  <option value="Grant Funding">Grant Funding</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Amount (₹ INR)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editFormData.amount}
                    onChange={(e) => setEditFormData({ ...editFormData, amount: e.target.value })}
                    className="w-full pl-7 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-extrabold focus:border-[#0073E6] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  required
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">External Reference ID</label>
                <input
                  type="text"
                  value={editFormData.referenceId}
                  onChange={(e) => setEditFormData({ ...editFormData, referenceId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0073E6] focus:bg-white font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0073E6] text-white hover:bg-[#005bb5] font-bold shadow-sm shadow-blue-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {entryToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Delete Ledger Transaction?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete <span className="font-mono font-bold text-slate-800">#{entryToDelete.id}</span> ({entryToDelete.description})? This will alter the live balance calculation.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setEntryToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
