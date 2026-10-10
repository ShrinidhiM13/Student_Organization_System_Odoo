"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FileText, Scale, CheckCircle2, AlertTriangle, ArrowLeft, Mail } from "lucide-react";

export default function TermsOfServicePage() {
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
                <Scale className="w-3.5 h-3.5" />
                <span>Association Bylaws & Terms</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-[#102B4C] tracking-tight">
                Skyline Terms of Service
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Last updated: October 10, 2026 • Effective for all active members and attendees
              </p>
            </div>

            {/* Content Body */}
            <div className="space-y-8 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    1
                  </span>
                  Acceptance of Terms
                </h2>
                <p>
                  By accessing the Skyline platform, registering for association membership, purchasing event tickets, or using our administrative tools, you agree to comply with and be bound by these Terms of Service (&quot;Terms&quot;) and the Skyline Student Association Constitution.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    2
                  </span>
                  Membership & Student Verification
                </h2>
                <p>
                  Full membership privileges (including discounted event passes, exclusive merchandise pricing, and voting rights in annual officer elections) require verification of active student enrollment. Members agree to provide accurate information and safeguard their login credentials.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    3
                  </span>
                  Event Ticketing & Seat Rescue Rules
                </h2>
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <h4 className="font-bold text-amber-900 text-xs uppercase tracking-wide flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Seat Rescue Waitlist & Anti-Scalping Policy
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-amber-950">
                    <li>Tickets are non-transferable outside the official Skyline platform. Reselling tickets above face value is strictly prohibited.</li>
                    <li>Waitlists for sold-out events are capped at precisely 20% of the event&apos;s venue capacity.</li>
                    <li>When an attendee cancels, an eligible refund is initiated, and the freed ticket is allocated to the next person in line via automated SMTP email notification.</li>
                    <li>The recipient has exactly <strong>15 minutes</strong> to claim the ticket. Unclaimed offers expire automatically and pass to the next member in the queue.</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    4
                  </span>
                  Financial Policies & Receipt Reimbursements
                </h2>
                <p>
                  The Skyline Treasury enforces strict fiduciary transparency:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Receipt-to-Books Submissions:</strong> Volunteers and officers submitting receipts for reimbursement must provide itemized, legible receipts incurred solely for authorized student association activities.</li>
                  <li><strong>Duplicate Prevention:</strong> The automated system flags similar receipt submissions for review. Submitting duplicate or fraudulent receipts is a violation of the Student Code of Conduct and will result in immediate suspension.</li>
                  <li><strong>Ledger Finality:</strong> Once approved and reconciled by the Treasurer, all postings to the financial ledger are permanently audit-logged.</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    5
                  </span>
                  Club Memory & Leadership Handovers
                </h2>
                <p>
                  Executive officers (President, Treasurer, Secretary, Event Director) agree to adhere to the Club Memory handover protocols at the conclusion of their term. Handovers require completion of designated transition checklists, disclosure of all account credentials, reconciliation of pending liabilities, and dual sign-off between outgoing and incoming leadership.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-base sm:text-lg font-black text-[#102B4C] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0879E8]/10 text-[#0879E8] text-xs font-black flex items-center justify-center">
                    6
                  </span>
                  Questions & Governance Inquiries
                </h2>
                <p>
                  For questions regarding these bylaws, contact the Skyline Executive Board or Faculty Advisor:
                </p>
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#0879E8] flex-shrink-0" />
                  <div>
                    <div className="font-bold text-[#102B4C] text-xs">Skyline Executive Board</div>
                    <div className="text-xs text-slate-600">governance@skyline.org • Office of Student Activities</div>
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
