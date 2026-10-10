"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import {
  Calendar,
  Ticket,
  Sparkles,
  Users,
  DollarSign,
  Plus,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Clock,
} from "lucide-react";

export default function AppEventsManagementPage() {
  const [events, setEvents] = useState(MOCK_EVENTS);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-900">
              Core Module
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Ticketing & Capacity
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Events & Ticketing Operations
          </h1>
          <p className="text-xs text-slate-600">
            Monitor capacity, manage ticket pricing tiers, verify attendance at the door, and manage Seat Rescue.
          </p>
        </div>

        <Link
          href="/app/seat-rescue"
          className="px-4 py-2.5 rounded-xl bg-[#102B4C] hover:bg-[#071629] text-[#D8F36A] text-xs font-extrabold shadow-md flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-[#D8F36A]" />
          <span>Seat Rescue Waitlist Station →</span>
        </Link>
      </div>

      {/* Events Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((evt) => {
          const isSoldOut = evt.status === "SOLD_OUT";
          const isCompleted = evt.status === "COMPLETED";

          return (
            <div
              key={evt.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="h-44 w-full relative">
                  <img
                    src={evt.coverImage}
                    alt={evt.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#102B4C] text-[#D8F36A]">
                      {evt.category}
                    </span>
                    {isSoldOut && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-600 text-white flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#D8F36A]" />
                        <span>Sold Out</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-[#102B4C] leading-snug">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold mt-1">
                      {formatDate(evt.startDate)} • {evt.venue}
                    </p>
                  </div>

                  {/* Capacity Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Tickets Booked</span>
                      <span className="text-slate-900">
                        {evt.totalSold} / {evt.totalCapacity} ({Math.round((evt.totalSold / evt.totalCapacity) * 100)}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isSoldOut ? "bg-red-500" : "bg-[#0879E8]"
                        }`}
                        style={{
                          width: `${Math.min(100, Math.round((evt.totalSold / evt.totalCapacity) * 100))}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Ticket Tiers Grid */}
                  {evt.ticketTiers.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {evt.ticketTiers.map((tier) => (
                        <div
                          key={tier.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                        >
                          <p className="font-bold text-slate-800">{tier.name}</p>
                          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                            General: {formatCurrency(tier.price)} • Member: {formatCurrency(tier.memberPrice)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Strip */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                {isSoldOut ? (
                  <Link
                    href="/app/seat-rescue"
                    className="font-bold text-[#0879E8] hover:underline flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Manage Seat Rescue Queue ({evt.currentWaitlistCount} Waitlisted) →</span>
                  </Link>
                ) : (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Tickets Active Online</span>
                  </span>
                )}

                <Link
                  href={`/events/${evt.id}`}
                  target="_blank"
                  className="font-bold text-slate-600 hover:text-slate-900 underline"
                >
                  Public View
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
