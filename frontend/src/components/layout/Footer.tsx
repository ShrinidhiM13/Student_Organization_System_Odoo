"use client";

import React from "react";
import Link from "next/link";
import { Layers, Heart, Sparkles } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#102B4C] text-slate-300 border-t border-slate-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#D8F36A]">
                <Layers className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight text-white">
                  Skyline<span className="text-[#0879E8]">.</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D8F36A] text-[#102B4C]">
                  Student OS
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              The unified operating system for student associations. Seamlessly managing members, sold-out event ticket rescue, OCR receipt bookkeeping, editorial archives, and annual leadership handovers.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Single-Org Architecture Active
              </span>
            </div>
          </div>

          {/* Special Features */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D8F36A]" />
              Special Features
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/app/seat-rescue" className="hover:text-white transition-colors">
                  Seat Rescue (Waitlist)
                </Link>
              </li>
              <li>
                <Link href="/app/receipt-to-books" className="hover:text-white transition-colors">
                  Receipt-to-Books (OCR)
                </Link>
              </li>
              <li>
                <Link href="/app/editorial" className="hover:text-white transition-colors">
                  Editorial & Archives
                </Link>
              </li>
              <li>
                <Link href="/app/club-memory" className="hover:text-white transition-colors">
                  Club Memory (Handover)
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Capabilities */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Core Modules
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/events" className="hover:text-white transition-colors">
                  Events & Ticketing
                </Link>
              </li>
              <li>
                <Link href="/app/members" className="hover:text-white transition-colors">
                  Member Directory & QR
                </Link>
              </li>
              <li>
                <Link href="/app/merchandise" className="hover:text-white transition-colors">
                  Merch & Inventory
                </Link>
              </li>
              <li>
                <Link href="/app/fundraising" className="hover:text-white transition-colors">
                  Fundraisers & Tasks
                </Link>
              </li>
              <li>
                <Link href="/app/finances" className="hover:text-white transition-colors">
                  Financial Ledger
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources & Info */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Skyline
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Blog & Campus News
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Committee
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} Skyline Student Association. All rights reserved.
          </p>
          <div className="flex items-center gap-1">
            Built for collegiate excellence & leadership continuity
          </div>
        </div>
      </div>
    </footer>
  );
};
