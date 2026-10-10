"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShieldCheck, Lock, Eye, FileText, ArrowLeft, Mail } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Breadcrumb */}
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0879E8] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Skyline Home</span>
            </Link>
          </div>

          {/* Policy Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-8">
            {/* Header */}
            <div className="border-b border-slate-100 pb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#0879E8] text-xs font-bold uppercase tracking-wider mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Legal & Compliance</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-[#102B4C] tracking-tight">
                Skyline Privacy Policy
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Last updated: October 10, 2026 • Effective Academic Year 2026-2027
              </p>
            </div>

            {/* Content Body */}
            <div className="space-y-8 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    1
                  </span>
                  Introduction & Purpose
                </h2>
                <p>
                  The Skyline Student Organization System (&quot;Skyline&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;the Platform&quot;) is the dedicated operating portal for the Skyline Student Association. We are committed to safeguarding the privacy and personal data of our student members, event attendees, donors, and campus partners.
                </p>
                <p>
                  This Privacy Policy outlines how personal data is collected, stored, processed, and protected when you interact with our public website, purchase event tickets, join waitlists via Seat Rescue, submit reimbursement receipts through Receipt-to-Books, or manage club operations.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    2
                  </span>
                  Information We Collect
                </h2>
                <p>We collect information necessary to facilitate student association services and event logistics:</p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Identity & Campus Data:</strong> Full name, university email address, student ID number, academic standing, and membership status.</li>
                  <li><strong>Event & Ticketing Data:</strong> Ticket tier selections, check-in QR codes, dietary requirements, and Seat Rescue waitlist timestamps.</li>
                  <li><strong>Financial & Expense Data:</strong> Order receipts, transaction reference numbers, and OCR-extracted vendor receipts uploaded for volunteer reimbursements.</li>
                  <li><strong>Operational Communications:</strong> Inquiries submitted through our contact portal and email notification logs (e.g. waitlist allocation alerts).</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    3
                  </span>
                  Special Feature Processing & OCR Notice
                </h2>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="font-bold text-[#102B4C] text-xs uppercase tracking-wide">
                    Receipt-to-Books OCR Processing
                  </h4>
                  <p className="text-xs text-slate-600">
                    When officers or volunteers submit expense receipts, optical character recognition (OCR) models analyze image text strictly to parse merchant names, amounts, dates, and itemized totals. Uploaded images are encrypted and stored in designated audit storage for campus treasury verification only.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="font-bold text-[#102B4C] text-xs uppercase tracking-wide">
                    Seat Rescue Waitlist Automation
                  </h4>
                  <p className="text-xs text-slate-600">
                    Waitlist positions for sold-out events are processed strictly on a First-Come, First-Served (FCFS) basis capped at 20% of event capacity. Email notifications sent upon seat reallocation contain secure, time-expiring claim tokens valid for exactly 15 minutes.
                  </p>
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    4
                  </span>
                  Data Sharing & Third Parties
                </h2>
                <p>
                  <strong>We do not sell, rent, or monetize student data under any circumstances.</strong> Data is shared only with authorized service providers essential for platform operations:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li>Campus Credit Union & Treasury auditors for financial reconciliation.</li>
                  <li>Transactional email servers (SMTP) for dispatching tickets and waitlist alerts.</li>
                  <li>University Student Activities Council for annual compliance verification.</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    5
                  </span>
                  Club Memory & Institutional Archival
                </h2>
                <p>
                  To preserve student organization continuity across graduating cohorts, historical event retrospectives, meeting minutes, and financial summaries are archived in the Club Memory repository. Personal contact details of past volunteers are redacted from publicly accessible historical records.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    6
                  </span>
                  Your Rights & Contact
                </h2>
                <p>
                  You may request a copy of your personal data, request correction of inaccurate records, or ask to delete your account by contacting the Executive Board:
                </p>
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#0879E8] flex-shrink-0" />
                  <div>
                    <div className="font-bold text-[#102B4C] text-xs">Skyline Student Association Privacy Officer</div>
                    <div className="text-xs text-slate-600">privacy@skyline.org • Campus Center Suite 304</div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
