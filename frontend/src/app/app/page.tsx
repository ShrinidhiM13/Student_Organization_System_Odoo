"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { formatCurrency } from "@/lib/utils/formatters";
import { MOCK_FINANCIAL_SUMMARY } from "@/lib/mocks/ledger.mock";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { MOCK_EXPENSES } from "@/lib/mocks/expenses.mock";
import {
  Users,
  Calendar,
  DollarSign,
  Sparkles,
  Receipt,
  BookOpen,
  History,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from "lucide-react";

export default function AppDashboardOverview() {
  const { currentRole, user } = useAuth();
  const soldOutEvent = MOCK_EVENTS.find((e) => e.status === "SOLD_OUT") || MOCK_EVENTS[0];
  const pendingExpenses = MOCK_EXPENSES.filter((e) => e.status === "PENDING_REVIEW");

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-[#102B4C] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#D8F36A] text-xs font-black uppercase tracking-wider mb-3">
            <span>Executive Console</span>
            <span>•</span>
            <span>Role: {currentRole}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
            Welcome back, {user?.name || "Student Leader"}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
            The Skyline Student Association operations are healthy. Spring Gala tickets are sold out with Seat Rescue actively filling cancellations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          <Link
            href="/app/seat-rescue"
            className="px-4 py-2.5 rounded-xl bg-[#D8F36A] hover:bg-[#cbf046] text-[#102B4C] text-xs font-black shadow-md transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Seat Rescue Live</span>
          </Link>
          <Link
            href="/app/receipt-to-books"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all flex items-center gap-1.5"
          >
            <Receipt className="w-3.5 h-3.5 text-emerald-400" />
            <span>Audit Receipts ({pendingExpenses.length})</span>
          </Link>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Active Members</span>
            <Users className="w-4 h-4 text-[#0879E8]" />
          </div>
          <div className="text-2xl font-black text-slate-900">142 Students</div>
          <p className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>+18 joined this week</span>
          </p>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Current Treasury</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {formatCurrency(MOCK_FINANCIAL_SUMMARY.currentCashBalance)}
          </div>
          <p className="text-[11px] font-semibold text-slate-500">
            Ledger reconciled & balanced
          </p>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Spring Gala Tickets</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">200 / 200 Sold</div>
          <p className="text-[11px] font-semibold text-amber-700">
            Waitlist: 14 students queued
          </p>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Expense Claims</span>
            <Receipt className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {pendingExpenses.length} Receipts
          </div>
          <p className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-amber-600" />
            <span>1 Duplicate Warning Flag</span>
          </p>
        </div>
      </div>

      {/* Special Feature Quick Stations (4 Bento Tiles) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-[#102B4C] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0879E8]" />
            <span>Special Feature Control Stations</span>
          </h2>
          <span className="text-xs font-bold text-slate-400">
            Live Functional Demos
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Tile 1: Seat Rescue */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-[#0879E8] transition-all">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900">
                Special Feature 1
              </span>
              <span className="text-xs font-bold text-emerald-600">Active</span>
            </div>
            <div>
              <h3 className="text-lg font-black text-[#102B4C]">
                Seat Rescue Engine
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Automated first-come first-served waitlist allocation when confirmed attendees cancel. Prevents empty gala seats and duplicate bookings.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-bold">Next in Queue: Elena Rostova (Queue #1)</p>
              <p className="text-[11px] text-amber-800">
                14 students waiting within the 40-seat capacity limit (20% cap).
              </p>
            </div>
            <Link
              href="/app/seat-rescue"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#0879E8] hover:underline"
            >
              <span>Open Seat Rescue Queue & Simulator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Tile 2: Receipt-to-Books */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-emerald-500 transition-all">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900">
                Special Feature 2
              </span>
              <span className="text-xs font-bold text-emerald-600">Active</span>
            </div>
            <div>
              <h3 className="text-lg font-black text-[#102B4C]">
                Receipt-to-Books Auditing
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Volunteer camera uploads with DeepSeek OCR line-item extraction. Duplicate warnings flag suspicious receipts before ledger insertion.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Duplicate Alert: Costco ($320.50)</span>
              </p>
              <p className="text-[11px] text-amber-800">
                Submitted by Sarah M. matches EXP-889 from Marcus T.
              </p>
            </div>
            <Link
              href="/app/receipt-to-books"
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:underline"
            >
              <span>Review Receipts & Duplicate Flag</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Tile 3: Editorial Studio */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-purple-500 transition-all">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-900">
                Special Feature 3
              </span>
              <span className="text-xs font-bold text-purple-600">Active</span>
            </div>
            <div>
              <h3 className="text-lg font-black text-[#102B4C]">
                Editorial & Archives Studio
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Shared rich-text publication studio. Manage draft lifecycle, public vs member-only visibility, SEO meta, and version history.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-900 space-y-1">
              <p className="font-bold">3 Published Articles • 1 Draft Saved</p>
              <p className="text-[11px] text-purple-800">
                Linked to historical event retrospective archives.
              </p>
            </div>
            <Link
              href="/app/editorial"
              className="inline-flex items-center gap-2 text-xs font-bold text-purple-700 hover:underline"
            >
              <span>Open Editorial Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Tile 4: Club Memory */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-blue-500 transition-all">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-900">
                Special Feature 4
              </span>
              <span className="text-xs font-bold text-[#0879E8]">Active</span>
            </div>
            <div>
              <h3 className="text-lg font-black text-[#102B4C]">
                Club Memory (Leadership Transition)
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Preserves operational continuity when student officers graduate. Multi-year record aggregation and audited transition checklists.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
              <p className="font-bold">AY 2025-2026 Presidential Transition</p>
              <p className="text-[11px] text-blue-800">
                Hannah Vance → Marcus Thorne (Checklist 75% complete).
              </p>
            </div>
            <Link
              href="/app/club-memory"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#0879E8] hover:underline"
            >
              <span>Manage Leadership Handover</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
