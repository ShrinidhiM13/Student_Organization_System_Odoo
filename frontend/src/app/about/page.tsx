"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Layers,
  ShieldCheck,
  History,
  Sparkles,
  Users,
  CheckCircle2,
  ArrowRight,
  BookOpen,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF4FF] text-[#0879E8] text-xs font-bold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>Product Philosophy & Architecture</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-[#102B4C] tracking-tight">
            Built for the realities of campus leadership.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Student leaders are full-time students first. Running a busy association shouldn't mean drowning in unorganized spreadsheets, misplaced receipts, or losing institutional knowledge every graduation.
          </p>
        </div>
      </section>

      {/* Main Content Sections */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 space-y-16">
        {/* The Problem */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0879E8]">
            The Structural Challenge
          </span>
          <h2 className="text-2xl font-black text-[#102B4C]">
            Why Student Organizations Struggle Today
          </h2>
          <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
            <p>
              In higher education, clubs are the lifeblood of campus culture. Yet almost every association operates with severe administrative fragmentation:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-medium text-slate-700">
              <li className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <strong>Member sign-ups:</strong> Tracked in a private spreadsheet that gets corrupted or lost.
              </li>
              <li className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <strong>Event ticketing:</strong> Cash exchanged at the door with no record of who attended.
              </li>
              <li className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <strong>Volunteer expenses:</strong> Reimbursed only after weeks of chasing paper receipts.
              </li>
              <li className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <strong>Leadership handovers:</strong> 100% executive turnover every year leads to operational amnesia.
              </li>
            </ul>
          </div>
        </div>

        {/* The Solution */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0879E8]">
            The Skyline Solution
          </span>
          <h2 className="text-2xl font-black text-[#102B4C]">
            One Unified Operating System
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Skyline acts as the digital backbone of the Skyline Student Association. We bring student registrations, member dues, tiered ticketing, merchandise inventory, volunteer fundraising, and double-entry treasury together into a single, cohesive interface.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-[#EAF4FF] border border-blue-100">
              <h4 className="font-bold text-sm text-[#102B4C] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0879E8]" />
                Automated Fair-Play Operations
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Seat Rescue prevents scalping and empty seats through automated first-come, first-served waitlist allocation upon cancellations.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
              <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Receipt-to-Books Accounting
              </h4>
              <p className="text-xs text-emerald-800 mt-1">
                Volunteers upload mobile photos of receipts, OCR extracts line items, and treasurers approve directly to the financial ledger with duplicate detection.
              </p>
            </div>
          </div>
        </div>

        {/* Leadership Continuity */}
        <div className="bg-[#102B4C] p-8 sm:p-10 rounded-3xl text-white shadow-xl space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D8F36A]">
            Perpetual Continuity
          </span>
          <h2 className="text-2xl font-black text-white">
            Club Memory: Bridging the Leadership Gap
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Every academic year, outgoing officers transition responsibilities to incoming students. Skyline’s Club Memory compiles historical event archives, vendor contracts, bank signatory handovers, and treasury reports across academic years. Dual sign-off checklists ensure clean credential transfer and zero lost knowledge.
          </p>
          <div className="pt-2">
            <Link
              href="/app/club-memory"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D8F36A] text-[#102B4C] font-extrabold text-xs shadow-md hover:bg-[#cbf046] transition-all"
            >
              <span>Explore Club Memory Engine</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Design Principles */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0879E8]">
            Design Standards
          </span>
          <h2 className="text-2xl font-black text-[#102B4C]">
            Our Core UX & Engineering Tenets
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h5 className="font-extrabold text-xs text-slate-900 mb-1">Mobile-First Velocity</h5>
              <p className="text-[11px] text-slate-600">
                Optimized for quick touch interactions on phones—checking in tickets at doors, scanning receipts, reviewing task lists.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h5 className="font-extrabold text-xs text-slate-900 mb-1">Zero Clutter & Noise</h5>
              <p className="text-[11px] text-slate-600">
                No decorative emojis as icons. Clean typography with Inter, Lucide React icons, and high-contrast charcoal & sky blue surfaces.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h5 className="font-extrabold text-xs text-slate-900 mb-1">Single-Org Clarity</h5>
              <p className="text-[11px] text-slate-600">
                Dedicated architecture engineered specifically for the Skyline Student Association without multi-tenant overhead.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
