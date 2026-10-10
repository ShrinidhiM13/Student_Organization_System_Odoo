"use client";

import React, { useState } from "react";
import { EventItem, WaitlistEntry } from "@/types";
import { useAuth } from "@/lib/context/AuthContext";
import { getWaitlistCap } from "@/lib/utils/formatters";
import { 
  Sparkles, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Mail, 
  Users, 
  ShieldCheck,
  ArrowRight
} from "lucide-react";

interface SeatRescueModalProps {
  event: EventItem;
  isOpen: boolean;
  onClose: () => void;
  onJoinSuccess?: (entry: WaitlistEntry) => void;
  existingEntry?: WaitlistEntry;
}

export const SeatRescueModal: React.FC<SeatRescueModalProps> = ({
  event,
  isOpen,
  onClose,
  onJoinSuccess,
  existingEntry,
}) => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [joinedEntry, setJoinedEntry] = useState<WaitlistEntry | null>(existingEntry || null);

  if (!isOpen) return null;

  const waitlistCap = getWaitlistCap(event.totalCapacity);
  const isCapped = event.currentWaitlistCount >= waitlistCap;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const newPosition = event.currentWaitlistCount + 1;
      const newEntry: WaitlistEntry = {
        id: `wl-${Date.now()}`,
        eventId: event.id,
        userId: user?.id || `guest-${Date.now()}`,
        userName: name,
        userEmail: email,
        position: newPosition,
        status: "WAITING",
        joinedAt: new Date().toISOString(),
        notificationLog: [
          {
            timestamp: new Date().toISOString(),
            type: "JOINED",
            message: `SMTP Dispatched: Waitlist confirmed for ${event.title} at Priority Queue Position #${newPosition}.`,
          },
        ],
      };

      setJoinedEntry(newEntry);
      setIsSubmitting(false);
      if (onJoinSuccess) onJoinSuccess(newEntry);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102B4C]/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden relative">
        {/* Header Banner */}
        <div className="bg-[#102B4C] p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8F36A] text-[#102B4C] text-xs font-black uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Seat Rescue Activated</span>
          </div>

          <h3 className="text-xl font-extrabold text-white leading-tight">
            Tickets Sold Out — Join Waitlist
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            {event.title} • Capacity: {event.totalCapacity} attendees
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {joinedEntry ? (
            /* Success State */
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  You are on the Priority Waitlist!
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  First Come, First Served (FCFS) Seat Rescue Queue
                </p>
              </div>

              {/* Position Display Pill */}
              <div className="p-4 rounded-xl bg-[#EAF4FF] border border-blue-200 inline-block w-full text-center">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0879E8]">
                  Your Current Waitlist Position
                </div>
                <div className="text-4xl font-extrabold text-[#102B4C] my-1">
                  #{joinedEntry.position}
                </div>
                <div className="text-[11px] text-slate-500">
                  Out of max {waitlistCap} waitlist capacity (20% cap policy)
                </div>
              </div>

              {/* Notification Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <Mail className="w-4 h-4 text-[#0879E8]" />
                  <span>SMTP Delivery Handshake</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  We sent a confirmation to <strong className="text-slate-900">{joinedEntry.userEmail}</strong>. If a confirmed attendee cancels, your seat will be automatically unlocked with a 15-minute claim window.
                </p>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#102B4C] hover:bg-[#091b31] text-white font-bold text-sm shadow-md transition-all"
              >
                Done
              </button>
            </div>
          ) : (
            /* Registration Form */
            <form onSubmit={handleJoin} className="space-y-4">
              {/* Rules Banner */}
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>How Seat Rescue Works</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-800">
                  1. When an attendee cancels, their refund is initiated and their seat is immediately allocated to the next eligible user in order (FCFS).<br />
                  2. Waitlists are strictly capped at <strong>20% of event capacity ({waitlistCap} max spots)</strong>. Currently {event.currentWaitlistCount} spots taken.
                </p>
              </div>

              {isCapped ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-center text-red-800 text-xs">
                  <p className="font-bold">Waitlist Capacity Reached</p>
                  <p className="mt-1">The waitlist for this event has reached its maximum 20% limit ({waitlistCap} people). Check back if spots open up.</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Elena Rostova"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student / Campus Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@campus.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number (Optional for SMS notifications)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Verifying Seat Availability...</span>
                    ) : (
                      <>
                        <span>Join Priority Waitlist</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
