"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SeatRescueModal } from "@/components/special-features/SeatRescueModal";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { EventItem } from "@/types";
import { formatDate, formatCurrency } from "@/lib/utils/formatters";
import {
  Calendar,
  MapPin,
  Sparkles,
  Ticket,
  Clock,
  ArrowRight,
  History,
  CheckCircle2,
  Image as ImageIcon,
} from "lucide-react";

export default function EventsDiscoveryPage() {
  const [filter, setFilter] = useState<"ALL" | "UPCOMING" | "ARCHIVES">("ALL");
  const [selectedEventForWaitlist, setSelectedEventForWaitlist] = useState<EventItem | null>(null);

  const filteredEvents = MOCK_EVENTS.filter((e) => {
    if (filter === "UPCOMING") return e.status === "UPCOMING" || e.status === "SOLD_OUT";
    if (filter === "ARCHIVES") return e.isArchived;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
      <Navbar />

      {/* Hero Header */}
      <section className="py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <span className="text-xs font-black uppercase tracking-wider text-[#0879E8]">
            Events & Historical Archives
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-[#102B4C]">
            Campus Experiences & Memories
          </h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Discover upcoming flagship events, secure member tickets, join automated Seat Rescue waitlists, or browse past retrospectives.
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-6 w-full">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filter === "ALL"
                ? "bg-[#102B4C] text-[#D8F36A] shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            All Campus Events
          </button>
          <button
            onClick={() => setFilter("UPCOMING")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filter === "UPCOMING"
                ? "bg-[#102B4C] text-[#D8F36A] shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            Upcoming & Live
          </button>
          <button
            onClick={() => setFilter("ARCHIVES")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              filter === "ARCHIVES"
                ? "bg-[#102B4C] text-[#D8F36A] shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Historical Archives</span>
          </button>
        </div>
      </section>

      {/* Events Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map((evt) => {
            const isSoldOut = evt.status === "SOLD_OUT";
            const isCompleted = evt.status === "COMPLETED";

            return (
              <div
                key={evt.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:border-[#0879E8] transition-all flex flex-col group"
              >
                {/* Poster Cover */}
                <div className="h-52 w-full relative overflow-hidden">
                  <img
                    src={evt.coverImage}
                    alt={evt.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                    {isCompleted && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-900/80 text-slate-200 flex items-center gap-1">
                        <History className="w-3 h-3" />
                        <span>Archived</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Event Details */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="text-lg font-extrabold text-[#102B4C] group-hover:text-[#0879E8] transition-colors leading-snug">
                      <Link href={`/events/${evt.id}`}>{evt.title}</Link>
                    </h2>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {evt.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#0879E8] flex-shrink-0" />
                      <span>{formatDate(evt.startDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{evt.venue}</span>
                    </div>
                  </div>

                  {/* Historical Recap Box (For Completed Events) */}
                  {isCompleted && evt.recapSummary && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                      <p className="font-bold text-slate-900 flex items-center gap-1 text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Post-Event Recap</span>
                      </p>
                      <p className="text-[11px] leading-relaxed">{evt.recapSummary}</p>
                    </div>
                  )}

                  {/* Action Button */}
                  <div className="pt-2">
                    {isSoldOut ? (
                      <button
                        onClick={() => setSelectedEventForWaitlist(evt)}
                        className="w-full py-2.5 rounded-xl bg-[#102B4C] hover:bg-[#091a2e] text-[#D8F36A] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Join Seat Rescue Waitlist</span>
                      </button>
                    ) : isCompleted ? (
                      <Link
                        href={`/events/${evt.id}`}
                        className="block w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs text-center transition-colors"
                      >
                        View Photo Archive & Recap →
                      </Link>
                    ) : (
                      <Link
                        href={`/events/${evt.id}`}
                        className="block w-full py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs text-center shadow-md transition-all"
                      >
                        Reserve Tickets →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />

      {/* Seat Rescue Waitlist Modal */}
      {selectedEventForWaitlist && (
        <SeatRescueModal
          event={selectedEventForWaitlist}
          isOpen={!!selectedEventForWaitlist}
          onClose={() => setSelectedEventForWaitlist(null)}
        />
      )}
    </div>
  );
}
