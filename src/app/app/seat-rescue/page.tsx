"use client";

import React from "react";
import { SeatRescueQueueView } from "@/components/special-features/SeatRescueQueueView";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { Sparkles, ShieldCheck, Mail, Clock, RotateCcw } from "lucide-react";

export default function SeatRescueDashboardPage() {
  const soldOutEvent = MOCK_EVENTS.find((e) => e.status === "SOLD_OUT") || MOCK_EVENTS[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Station Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900">
              Special Feature 1
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Operational Automation
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Seat Rescue Station — Automated Waitlists
          </h1>
          <p className="text-xs text-slate-600">
            Automatically fill cancelled spots for sold-out events using First Come, First Served priority.
          </p>
        </div>
      </div>

      {/* Rules & Policy Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0879E8] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>20% Capacity Cap</span>
          </div>
          <p className="text-sm font-bold text-slate-900">
            Max 40 Waitlist Slots ({soldOutEvent.totalCapacity} Total Capacity)
          </p>
          <p className="text-[11px] text-slate-500">
            Guarantees waitlist participants have realistic odds without overselling.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Atomic FCFS Re-allocation</span>
          </div>
          <p className="text-sm font-bold text-slate-900">
            Instant Gateway Refund & Offer
          </p>
          <p className="text-[11px] text-slate-500">
            When an attendee cancels, refund initiates and seat passes to queue #1 immediately.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wider text-purple-600 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            <span>SMTP Handshake Logs</span>
          </div>
          <p className="text-sm font-bold text-slate-900">
            15-Minute Offer Countdown
          </p>
          <p className="text-[11px] text-slate-500">
            Offers auto-expire after 15 minutes, cascading safely to the next waitlisted user.
          </p>
        </div>
      </div>

      {/* Interactive Queue Component */}
      <SeatRescueQueueView event={soldOutEvent} />
    </div>
  );
}
