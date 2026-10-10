"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SeatRescueModal } from "@/components/special-features/SeatRescueModal";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { formatCurrency, formatDate, formatDateTime, getWaitlistCap } from "@/lib/utils/formatters";
import {
  Calendar,
  MapPin,
  Sparkles,
  Ticket,
  Clock,
  ArrowLeft,
  Users,
  CheckCircle2,
  DollarSign,
  ShieldCheck,
  Image as ImageIcon,
} from "lucide-react";

export default function EventDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [waitlistModalOpen, setWaitlistModalOpen] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(false);

  const event = MOCK_EVENTS.find((e) => e.id === id) || MOCK_EVENTS[0];
  const isSoldOut = event.status === "SOLD_OUT";
  const isCompleted = event.status === "COMPLETED";
  const waitlistCap = getWaitlistCap(event.totalCapacity);

  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 max-w-5xl mx-auto px-4 sm:px-6 w-full">
        {/* Breadcrumb Back */}
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0879E8] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Event Directory</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="h-72 sm:h-96 w-full relative">
                <img
                  src={event.coverImage}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-[#102B4C] text-[#D8F36A]">
                    {event.category}
                  </span>
                  {isSoldOut && (
                    <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-red-600 text-white flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Sold Out (Seat Rescue Active)</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div>
                  <h1 className="text-3xl font-black text-[#102B4C]">
                    {event.title}
                  </h1>
                  <p className="text-xs text-slate-500 font-semibold mt-1">
                    Organized by {event.organizer}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#0879E8] flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Date & Time</p>
                      <p className="text-slate-500">{formatDateTime(event.startDate)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Venue</p>
                      <p className="text-slate-500">{event.venue}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-base font-extrabold text-[#102B4C]">About This Event</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {event.description}
                  </p>
                </div>

                {/* Retrospective Gallery (For Archives) */}
                {isCompleted && event.galleryImages && (
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h3 className="text-base font-extrabold text-[#102B4C] flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-[#0879E8]" />
                      <span>Historical Event Gallery Archive</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {event.galleryImages.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt="Event archive photo"
                          className="rounded-2xl h-44 w-full object-cover shadow-sm"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar / Ticket Box */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Capacity Status
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {event.totalSold} / {event.totalCapacity} Booked
                </span>
              </div>

              {isSoldOut ? (
                /* Sold Out & Seat Rescue Action */
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Official Waitlist Active</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-amber-800">
                      All {event.totalCapacity} tickets are spoken for. Our automated <strong>Seat Rescue</strong> fills released spots on a First Come First Served basis.
                    </p>
                    <div className="text-[10px] font-bold text-amber-900 pt-1">
                      Current queue: {event.currentWaitlistCount} / {waitlistCap} max capacity (20% cap)
                    </div>
                  </div>

                  <button
                    onClick={() => setWaitlistModalOpen(true)}
                    className="w-full py-3.5 rounded-2xl bg-[#102B4C] hover:bg-[#08182b] text-[#D8F36A] font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Join Priority Waitlist</span>
                  </button>
                </div>
              ) : isCompleted ? (
                /* Completed State */
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 text-xs space-y-2 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="font-bold text-slate-900">Event Successfully Completed</p>
                  <p className="text-[11px] text-slate-500">
                    This event has concluded and is preserved in our Club Memory archives.
                  </p>
                </div>
              ) : (
                /* Open Ticket Tiers */
                <div className="space-y-4">
                  <div className="space-y-3">
                    {event.ticketTiers.map((tier) => (
                      <div
                        key={tier.id}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-[#0879E8] transition-colors text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-slate-900">{tier.name}</span>
                          <span className="text-sm font-extrabold text-[#0879E8]">
                            {tier.price === 0 ? "FREE" : formatCurrency(tier.price)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                          <span>Member price: {formatCurrency(tier.memberPrice)}</span>
                          <span>{tier.capacity - tier.soldCount} spots left</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {ticketSuccess ? (
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs text-center font-bold">
                      ✓ Ticket Reserved! Confirmation sent via email.
                    </div>
                  ) : (
                    <button
                      onClick={() => setTicketSuccess(true)}
                      className="w-full py-3.5 rounded-2xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-extrabold text-xs shadow-md transition-all"
                    >
                      Reserve Ticket with Campus ID
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Seat Rescue Modal */}
      <SeatRescueModal
        event={event}
        isOpen={waitlistModalOpen}
        onClose={() => setWaitlistModalOpen(false)}
      />
    </div>
  );
}
