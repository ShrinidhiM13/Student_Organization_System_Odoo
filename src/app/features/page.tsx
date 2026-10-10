"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Sparkles,
  Receipt,
  BookOpen,
  History,
  Users,
  Ticket,
  ShoppingBag,
  Target,
  DollarSign,
  Megaphone,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export default function FeaturesPage() {
  const features = [
    {
      id: "seat-rescue",
      number: "01",
      badge: "Special Feature 1",
      badgeColor: "bg-amber-100 text-amber-900",
      title: "Seat Rescue — Automated Waitlists & Spot Reallocation",
      desc: "Solves the sold-out gala problem. Caps waitlists at 20% of event capacity, orders users strictly by First Come First Served (FCFS), and automatically issues payment gateway refunds when confirmed attendees cancel while reallocating the seat to the next waitlisted user.",
      bullets: [
        "Interactive sold-out popup with real-time queue position display",
        "Sensible rounding rule (Math.ceil(capacity * 0.20)) with min 1 for small capacities",
        "Automatic eligible refund processing via payment integration",
        "15-minute claim countdown timer with SMTP confirmation email dispatch",
        "Concurrency and database transaction protection against duplicate bookings",
      ],
      link: "/app/seat-rescue",
      linkText: "Launch Seat Rescue Simulator",
      icon: Sparkles,
    },
    {
      id: "receipt-to-books",
      number: "02",
      badge: "Special Feature 2",
      badgeColor: "bg-emerald-100 text-emerald-900",
      title: "Receipt-to-Books — Expense Auditing & OCR Capture",
      desc: "Eliminates volunteer reimbursement paperwork. Volunteers snap photos of receipts on mobile devices. DeepSeek OCR extracts merchant name, date, subtotal, sales tax, and items for quick review before submission.",
      bullets: [
        "Mobile camera photo capture or file upload with instant manual-entry fallback",
        "Duplicate receipt detection flagging matching merchant/amount/date combinations",
        "Treasurer review interface with warnings and direct links to conflicting records",
        "Policy enforcement: warnings alert human review and never auto-reject",
        "One-click approval automatically posts to the double-entry financial ledger",
      ],
      link: "/app/receipt-to-books",
      linkText: "Open Receipt-to-Books Review Station",
      icon: Receipt,
    },
    {
      id: "editorial-archives",
      number: "03",
      badge: "Special Feature 3",
      badgeColor: "bg-purple-100 text-purple-900",
      title: "Editorial Studio & Historical Event Archives",
      desc: "A unified publishing platform powering both the public website and internal club communications. Create articles with rich text, images, categories, tags, author credentials, SEO metadata, and version preservation.",
      bullets: [
        "Full content lifecycle states: Draft, Review, Scheduled, Published, Archived",
        "Audience access control: Public vs. Members-Only (dues required)",
        "Direct linking between retrospective articles and historical event records",
        "Revision version history tracking author edits and change logs",
        "Search engine optimization (SEO) title and description customization",
      ],
      link: "/app/editorial",
      linkText: "Access Editorial Studio",
      icon: BookOpen,
    },
    {
      id: "club-memory",
      number: "04",
      badge: "Special Feature 4",
      badgeColor: "bg-blue-100 text-blue-900",
      title: "Club Memory — Annual Leadership Transition System",
      desc: "Prevents institutional knowledge loss when executive officers graduate. Aggregates multi-year historical records across academic years and coordinates dual sign-off checklists for President, Treasurer, and Event roles.",
      bullets: [
        "Incoming officer onboarding dashboard with historical context and action items",
        "Audited transition checklists for banking, credentials, and room reservations",
        "Discrepancy and open expense flagging before administrative surrender",
        "Preserves original authorship and complete historical audit trails",
        "Multi-year search across academic years, semesters, roles, and document types",
      ],
      link: "/app/club-memory",
      linkText: "Explore Club Memory Transition Portal",
      icon: History,
    },
  ];

  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
      <Navbar />

      <section className="py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <span className="text-xs font-black uppercase tracking-wider text-[#0879E8]">
            Platform Capabilities
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-[#102B4C]">
            Features Built for Campus Impact
          </h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            A comprehensive look at the modules and special features powering the Skyline Student Organization System.
          </p>
        </div>
      </section>

      {/* Feature Deep Dives */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        {features.map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.id}
              className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-black text-slate-300">
                    {feat.number}
                  </span>
                  <span className={`text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${feat.badgeColor}`}>
                    {feat.badge}
                  </span>
                </div>
                <Link
                  href={feat.link}
                  className="text-xs font-bold text-[#0879E8] hover:underline flex items-center gap-1.5"
                >
                  <span>{feat.linkText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div>
                <h2 className="text-2xl font-black text-[#102B4C]">
                  {feat.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {feat.desc}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F4F9FF] border border-slate-200/80 space-y-2.5">
                <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Key Technical Specifications:
                </p>
                <ul className="space-y-2 text-xs text-slate-700">
                  {feat.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0879E8] flex-shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </section>

      <Footer />
    </div>
  );
}
