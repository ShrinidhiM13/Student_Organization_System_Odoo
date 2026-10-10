"use client";

import React, { useState } from "react";
import Link from "next/link";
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
} from "lucide-react";

export default function FinancesPage() {
  const [entries, setEntries] = useState<LedgerEntry[]>(MOCK_LEDGER_ENTRIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // New entry form state
  const [newType, setNewType] = useState<"INCOME" | "EXPENSE">("INCOME");
  const [newCategory, setNewCategory] = useState<string>("Membership Dues");
  const [newAmount, setNewAmount] = useState<string>("");
  const [newDescription, setNewDescription] = useState<string>("");
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [newReferenceId, setNewReferenceId] = useState<string>("");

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
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#102B4C] text-[#D8F36A]">
              Treasury Ledger
            </span>
            <span className="text-xs font-medium text-slate-500">
              Audit-Ready Double-Entry Bookkeeping
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] tracking-tight">
            Financial Ledger & Treasury
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Track membership dues, ticket revenues, merchandise sales, and automated OCR expense postings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/app/receipt-to-books"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors shadow-sm"
          >
            <Receipt className="w-4 h-4 text-emerald-600" />
            Receipt-to-Books (OCR)
          </Link>

          <button
            onClick={() => setIsNewEntryOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0879E8] text-white hover:bg-[#0768c7] transition-all shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Post Entry
          </button>
        </div>
      </div>

      {/* Export feedback toast */}
      {exportNotice && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500 text-white text-xs font-semibold shadow-md animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{exportNotice}</span>
          </div>
          <button onClick={() => setExportNotice(null)} className="hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Cash Balance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#0879E8]/5 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Treasury Reserve
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#0879E8]/10 text-[#0879E8] flex items-center justify-center font-bold text-sm">
              ₹
            </div>
          </div>
          <div className="text-2xl font-black text-[#102B4C]">
            ₹{dynamicNetBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] font-medium text-emerald-600 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Reconciled with campus credit union
          </p>
        </div>

        {/* Total Income */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Inflows
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600">
            +₹{dynamicTotalIncome.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Dues, ticket sales, merch & donations
          </p>
        </div>

        {/* Total Expenses */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Outflows
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FF786B]/15 text-[#FF786B] flex items-center justify-center">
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

        {/* Operating Margin */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Solvency Ratio
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#102B4C]">
            {dynamicTotalIncome > 0
              ? `${Math.round(((dynamicTotalIncome - dynamicTotalExpense) / dynamicTotalIncome) * 100)}%`
              : "0%"}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Healthy surplus ahead of Spring Gala
          </p>
        </div>
      </div>

      {/* Revenue Stream Breakdown Pill Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#102B4C] uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#0879E8]" />
            Revenue Category Distribution
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">
            Academic Year 2025-2026
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
            <div className="text-[11px] font-bold text-blue-900">Ticket Sales</div>
            <div className="text-base font-extrabold text-[#0879E8] mt-0.5">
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
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0879E8] focus:bg-white"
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
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0879E8]"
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

      {/* Ledger Table */}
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
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-[#0879E8] text-[10px] font-bold border border-blue-200">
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
                  </tr>
                );
              })}

              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="font-semibold text-sm text-slate-700">No ledger entries found</p>
                    <p className="text-xs text-slate-400 mt-1">Try resetting your filters or search keywords.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Entry Modal */}
      {isNewEntryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#102B4C] text-white">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#D8F36A]" />
                <h3 className="font-extrabold text-base">Record Ledger Transaction</h3>
              </div>
              <button
                onClick={() => setIsNewEntryOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEntry} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1.5">Transaction Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setNewType("INCOME");
                      setNewCategory("Membership Dues");
                    }}
                    className={`py-2 px-3 rounded-xl border text-center transition-all ${
                      newType === "INCOME"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    + Income (Inflow)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewType("EXPENSE");
                      setNewCategory("Operations");
                    }}
                    className={`py-2 px-3 rounded-xl border text-center transition-all ${
                      newType === "EXPENSE"
                        ? "bg-[#FF786B]/10 border-[#FF786B] text-[#FF786B] font-extrabold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    - Expense (Outflow)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8] focus:bg-white"
                  >
                    {newType === "INCOME" ? (
                      <>
                        <option value="Membership Dues">Membership Dues</option>
                        <option value="Ticket Sales">Ticket Sales</option>
                        <option value="Merchandise">Merchandise</option>
                        <option value="Fundraiser">Fundraiser</option>
                      </>
                    ) : (
                      <>
                        <option value="Operations">Operations</option>
                        <option value="Volunteer Reimbursement">Volunteer Reimbursement</option>
                        <option value="Supplies">Supplies</option>
                        <option value="Venue">Venue</option>
                      </>
                    )}
                  </select>
                </div>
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
                    className="w-full pl-7 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-extrabold focus:border-[#0879E8] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Campus Activities Board Student Grant Allocation"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">External Reference ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. PO-8821, BANK-DEPOSIT-44"
                  value={newReferenceId}
                  onChange={(e) => setNewReferenceId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0879E8] focus:bg-white font-mono"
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
                  className="px-5 py-2 rounded-xl bg-[#0879E8] text-white hover:bg-[#0768c7] font-bold shadow-sm"
                >
                  Post to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
