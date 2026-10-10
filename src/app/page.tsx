"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SeatRescueModal } from "@/components/special-features/SeatRescueModal";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { MOCK_BLOG_POSTS } from "@/lib/mocks/articles.mock";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import {
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Users,
  DollarSign,
  Receipt,
  BookOpen,
  History,
  ShoppingBag,
  Target,
  Megaphone,
  Ticket,
  ChevronRight,
  Zap,
} from "lucide-react";

export default function HomePage() {
  const [seatRescueModalOpen, setSeatRescueModalOpen] = useState(false);
  const soldOutEvent = MOCK_EVENTS.find((e) => e.status === "SOLD_OUT") || MOCK_EVENTS[0];

  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col selection:bg-[#D8F36A] selection:text-[#102B4C]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
        {/* Ambient mesh background */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-300/40 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 -right-32 w-96 h-96 bg-[#D8F36A]/30 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#0879E8] animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#102B4C]">
                The Student Organization Operating System
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#102B4C] leading-[1.1]">
              Run events, members, and money{" "}
              <span className="text-[#0879E8] underline decoration-[#D8F36A] decoration-4 underline-offset-8">
                in one unified place.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
              Eliminate spreadsheet fragmentation, door cash chaos, scattered WhatsApp updates, and lost receipts. Skyline unites campus operations with automated ticket rescues, OCR expense audits, and perpetual leadership memory.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/app"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-[#102B4C] hover:bg-[#08182b] text-white font-extrabold text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 group"
              >
                <span>Launch Management Console</span>
                <ArrowRight className="w-4 h-4 text-[#D8F36A] group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/features"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-[#E2E8F0] shadow-sm transition-all text-center"
              >
                Explore System Architecture
              </Link>
            </div>

            {/* Trust Pill */}
            <div className="pt-4 flex items-center justify-center gap-6 text-xs text-slate-500 font-semibold">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                Single-Org Dedicated Architecture
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                Four Special Features Built-in
              </span>
            </div>
          </div>

          {/* Interactive Bento Showcase Card */}
          <div className="mt-14 max-w-5xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-6 sm:p-8 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#0879E8]">
                    Live System Snapshot • Skyline Executive Console
                  </span>
                  <h3 className="text-xl font-extrabold text-[#102B4C] mt-0.5">
                    Spring Semester Campus Operations
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    Ledger Balanced: $12,480.50
                  </span>
                  <Link
                    href="/app"
                    className="text-xs font-bold text-[#0879E8] hover:underline flex items-center gap-1"
                  >
                    <span>Full Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Showcase Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6">
                {/* Card 1: Seat Rescue Highlight */}
                <div className="p-5 rounded-2xl bg-[#EAF4FF] border border-blue-200/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#0879E8] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-black uppercase bg-[#102B4C] text-[#D8F36A] px-2 py-0.5 rounded-full">
                      Seat Rescue
                    </span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-[#102B4C]">
                      Spring Gala Waitlist FCFS
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Event sold out at 200 seats. 14 students waitlisted within 20% cap. Instant seat re-allocation active.
                    </p>
                  </div>
                  <button
                    onClick={() => setSeatRescueModalOpen(true)}
                    className="w-full py-2 rounded-xl bg-white hover:bg-blue-50 text-[#0879E8] font-bold text-xs border border-blue-200 shadow-sm transition-all text-center"
                  >
                    Test Waitlist Join Popup →
                  </button>
                </div>

                {/* Card 2: Receipt-to-Books Highlight */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                      <Receipt className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      Receipt-to-Books
                    </span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-[#102B4C]">
                      Automated OCR Auditing
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Volunteer receipts parsed in seconds. Duplicate warning flags protect the student ledger against double payments.
                    </p>
                  </div>
                  <Link
                    href="/app/receipt-to-books"
                    className="block w-full py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs border border-slate-200 shadow-sm transition-all text-center"
                  >
                    Inspect OCR Review Queue →
                  </Link>
                </div>

                {/* Card 3: Club Memory Highlight */}
                <div className="p-5 rounded-2xl bg-[#F3EEFF] border border-purple-200/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#8060E8] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                      <History className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-black uppercase bg-purple-100 text-purple-900 px-2 py-0.5 rounded-full">
                      Club Memory
                    </span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-[#102B4C]">
                      Zero Institutional Amnesia
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Historical records from 3 academic years assembled. President & Treasurer dual sign-off checklists live.
                    </p>
                  </div>
                  <Link
                    href="/app/club-memory"
                    className="block w-full py-2 rounded-xl bg-white hover:bg-purple-50 text-purple-900 font-bold text-xs border border-purple-200 shadow-sm transition-all text-center"
                  >
                    View Transition Dashboard →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The 4 Special Features Spotlight Grid */}
      <section className="py-20 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-black uppercase tracking-wider text-[#0879E8]">
              Engineered for Hackathon Excellence
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#102B4C]">
              Four Special Engineering Capabilities
            </h2>
            <p className="text-sm text-slate-600">
              Directly addressing the critical friction points of collegiate organizations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-3xl bg-[#F4F9FF] border border-[#E2E8F0] space-y-4 hover:border-[#0879E8] transition-all group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
                  Feature 1
                </span>
                <span className="text-xs font-bold text-slate-400">Waitlist Management</span>
              </div>
              <h3 className="text-2xl font-black text-[#102B4C] group-hover:text-[#0879E8] transition-colors">
                Seat Rescue — Automatically Fill Cancelled Spots
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                When an event sells out, an interactive waitlist popup engages students with their live queue position. When an attendee cancels, an automated payment refund is initiated and the seat is atomically allocated to the next eligible waitlisted user with SMTP confirmation.
              </p>
              <ul className="space-y-2 text-xs text-slate-700 pt-2 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0879E8]" />
                  <span>Strict 20% capacity cap enforcement (ceiling rounding rule)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0879E8]" />
                  <span>First Come, First Served (FCFS) priority allocation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0879E8]" />
                  <span>Real-time SMTP notification dispatch & timeout expiration handling</span>
                </li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/app/seat-rescue"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#0879E8] hover:underline"
                >
                  <span>Launch Live Seat Rescue Simulator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-3xl bg-[#F4F9FF] border border-[#E2E8F0] space-y-4 hover:border-emerald-500 transition-all group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900">
                  Feature 2
                </span>
                <span className="text-xs font-bold text-slate-400">Expense & Audit</span>
              </div>
              <h3 className="text-2xl font-black text-[#102B4C] group-hover:text-emerald-700 transition-colors">
                Receipt-to-Books — Expenses Without Paperwork
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Volunteers snap receipt photos on mobile. DeepSeek OCR extracts merchant, date, amount, and tax. Submitters review and edit before submitting. The treasurer receives instant duplicate warnings with match comparisons before approving directly to the ledger.
              </p>
              <ul className="space-y-2 text-xs text-slate-700 pt-2 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Camera & file upload with instant manual-entry fallback</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Duplicate & suspicious detection warnings (never auto-rejects)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>One-click approval updates financial ledger automatically</span>
                </li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/app/receipt-to-books"
                  className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:underline"
                >
                  <span>Open Receipt-to-Books Review Station</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-3xl bg-[#F4F9FF] border border-[#E2E8F0] space-y-4 hover:border-purple-500 transition-all group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100 text-purple-900">
                  Feature 3
                </span>
                <span className="text-xs font-bold text-slate-400">Content Engine</span>
              </div>
              <h3 className="text-2xl font-black text-[#102B4C] group-hover:text-purple-700 transition-colors">
                Editorial Studio & Historical Event Archives
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                A shared publishing system supporting both public news and member-only updates. Articles feature rich-text formatting, image captions, author roles, categories, tags, SEO metadata, and full revision version history.
              </p>
              <ul className="space-y-2 text-xs text-slate-700 pt-2 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  <span>Full lifecycle: Draft, Review, Scheduled, Published, Archived</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  <span>Public vs. Member-Only visibility protection</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  <span>Historical event archives linked directly to retrospectives</span>
                </li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/app/editorial"
                  className="inline-flex items-center gap-2 text-xs font-bold text-purple-700 hover:underline"
                >
                  <span>Access Editorial & Archives Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="p-8 rounded-3xl bg-[#F4F9FF] border border-[#E2E8F0] space-y-4 hover:border-blue-500 transition-all group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-100 text-blue-900">
                  Feature 4
                </span>
                <span className="text-xs font-bold text-slate-400">Continuity & Governance</span>
              </div>
              <h3 className="text-2xl font-black text-[#102B4C] group-hover:text-[#0879E8] transition-colors">
                Club Memory — Leadership Handover System
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Preserves operational continuity when student officers graduate. Automatically compiles historical events, budgets, expenses, and bylaws across academic years. Dual sign-off checklists securely transfer role authority and revoke outgoing access.
              </p>
              <ul className="space-y-2 text-xs text-slate-700 pt-2 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0879E8]" />
                  <span>Incoming officer context dashboard with priority action steps</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0879E8]" />
                  <span>Audited checklists for banking, credentials, and room reservations</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0879E8]" />
                  <span>Multi-year search across academic years, semesters, and record types</span>
                </li>
              </ul>
              <div className="pt-4">
                <Link
                  href="/app/club-memory"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#0879E8] hover:underline"
                >
                  <span>Explore Club Memory & Transition Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Grid (All 8 modules from problem statement) */}
      <section className="py-20 bg-[#EAF4FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="text-xs font-black uppercase tracking-wider text-[#0879E8]">
              Complete Operational Suite
            </span>
            <h2 className="text-3xl font-black text-[#102B4C]">
              Built Around Everyday Campus Realities
            </h2>
            <p className="text-sm text-slate-600">
              Every tool a student association needs to function with zero administrative overhead.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0879E8] flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Member Registrations & QR</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sign up new students in seconds. Automated dues tracking, renewal alerts, and instant QR verification at the event door.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Ticket className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Tiered Event Ticketing</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Online tickets with member discounts, real-time capacity caps, and mobile check-in. Attendance and revenue analytics instantly generated.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Merchandise & Inventory</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pre-order hoodies and campus tees by size (XS to 2XL). Automated inventory deduction and member price discounting.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Target className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Fundraising & Volunteer Tasks</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Organize bake sales and charity drives. Break down responsibilities: who is baking, who is buying supplies, who runs the table.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                <DollarSign className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Double-Entry Financial Ledger</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                One single ledger tracking dues, ticket revenue, merch profits, and volunteer reimbursements. Transparent end-of-semester audit reports.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
                <Megaphone className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Broadcast Announcements</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Post one announcement that reaches everyone via website and mailing list. Permanent historical record of what was communicated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Content & Stories Section */}
      <section className="py-20 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#0879E8]">
                Editorial & Event Recaps
              </span>
              <h2 className="text-3xl font-black text-[#102B4C] mt-1">
                Stories from the Student Body
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-xs font-bold text-[#0879E8] hover:underline flex items-center gap-1.5"
            >
              <span>View All Publications</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_BLOG_POSTS.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col rounded-2xl bg-[#F4F9FF] border border-slate-200 overflow-hidden hover:border-[#0879E8] transition-all"
              >
                <div className="h-44 w-full overflow-hidden relative">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#102B4C] text-[#D8F36A]">
                    {post.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-extrabold text-base text-[#102B4C] group-hover:text-[#0879E8] transition-colors leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
                      {post.summary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                    <span>By {post.author.name}</span>
                    <span>{post.readingTimeMinutes} min read</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-20 bg-[#102B4C] text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#D8F36A] text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5" />
            <span>Ready for the Semester</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Elevate your student organization today.
          </h2>

          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Experience the digital operating system built for student life. Test our four special features directly from the live console.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/app"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#D8F36A] hover:bg-[#cbf046] text-[#102B4C] font-black text-sm shadow-xl transition-all"
            >
              Enter Skyline Console
            </Link>
            <Link
              href="/about"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all"
            >
              Read About Architecture
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      {/* Seat Rescue Waitlist Modal */}
      <SeatRescueModal
        event={soldOutEvent}
        isOpen={seatRescueModalOpen}
        onClose={() => setSeatRescueModalOpen(false)}
      />
    </div>
  );
}
