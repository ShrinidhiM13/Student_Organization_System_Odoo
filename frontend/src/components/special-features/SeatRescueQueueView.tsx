"use client";

import React, { useState } from "react";
import { WaitlistEntry, EventItem } from "@/types";
import { INITIAL_SPRING_GALA_WAITLIST, getWaitlistCap } from "@/lib/mocks/seat-rescue.mock";
import { formatCurrency, formatDateTime } from "@/lib/utils/formatters";
import {
  Sparkles,
  Users,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  Mail,
  Clock,
  ArrowRight,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

interface SeatRescueQueueViewProps {
  event: EventItem;
}

export const SeatRescueQueueView: React.FC<SeatRescueQueueViewProps> = ({ event }) => {
  const [queue, setQueue] = useState<WaitlistEntry[]>(INITIAL_SPRING_GALA_WAITLIST);
  const [allocatedUser, setAllocatedUser] = useState<WaitlistEntry | null>(null);
  const [logs, setLogs] = useState<Array<{ timestamp: string; title: string; detail: string; badge: string }>>([
    {
      timestamp: new Date().toLocaleTimeString(),
      title: "Queue Initialized",
      detail: "FCFS queue active for Spring Gala 2026. 20% capacity cap strictly enforced (Max 40 entries).",
      badge: "SYSTEM",
    },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const waitlistCap = getWaitlistCap(event.totalCapacity);

  // Simulation: Confirmed attendee cancels ticket
  const handleSimulateCancellation = () => {
    if (queue.length === 0) return;

    setIsProcessing(true);

    setTimeout(() => {
      // Pick first person in queue
      const [nextInLine, ...remaining] = queue;

      // Re-index remaining queue positions
      const reindexed = remaining.map((entry, idx) => ({
        ...entry,
        position: idx + 1,
        notificationLog: [
          ...entry.notificationLog,
          {
            timestamp: new Date().toISOString(),
            type: "POSITION_UPDATE" as const,
            message: `SMTP: Queue advanced. Your new position is #${idx + 1}.`,
          },
        ],
      }));

      const newlyAllocated: WaitlistEntry = {
        ...nextInLine,
        status: "OFFERED",
        offerExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        notificationLog: [
          ...nextInLine.notificationLog,
          {
            timestamp: new Date().toISOString(),
            type: "SEAT_OFFERED" as const,
            message: `SMTP: Spot available! Claim offer sent with 15-minute countdown window.`,
          },
        ],
      };

      setAllocatedUser(newlyAllocated);
      setQueue(reindexed);

      // Add to audit trail log
      setLogs((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          title: `Seat Rescued: Allocated to ${newlyAllocated.userName}`,
          detail: `Confirmed attendee cancelled. Refund of ₹499.00 initiated via payment provider. Seat allocated to ${newlyAllocated.userEmail} (Queue #${nextInLine.position} -> CLAIMED).`,
          badge: "RESCUED",
        },
        ...prev,
      ]);

      setIsProcessing(false);
    }, 700);
  };

  const handleResetQueue = () => {
    setQueue(INITIAL_SPRING_GALA_WAITLIST);
    setAllocatedUser(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Controller Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse"></span>
            <span className="text-xs font-black uppercase tracking-wider text-[#0879E8]">
              Automated FCFS Engine
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-[#102B4C] mt-1">
            Seat Rescue: {event.title}
          </h2>
          <p className="text-xs text-slate-500">
            Enforcing First Come, First Served ordering and 20% capacity cap ({queue.length}/{waitlistCap} waitlist capacity).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetQueue}
            className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset Demo</span>
          </button>

          <button
            onClick={handleSimulateCancellation}
            disabled={isProcessing || queue.length === 0}
            className="px-4 py-2.5 rounded-xl bg-[#102B4C] hover:bg-[#071629] text-[#D8F36A] font-extrabold text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-[#D8F36A]" />
            <span>{isProcessing ? "Processing Rescue..." : "Simulate Attendee Cancellation"}</span>
          </button>
        </div>
      </div>

      {/* Allocated Banner (If active) */}
      {allocatedUser && (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">
                  Automated Seat Allocation
                </span>
                <span className="text-xs font-semibold text-emerald-700">
                  15-Min Claim Window Active
                </span>
              </div>
              <p className="text-base font-extrabold text-emerald-950 mt-0.5">
                Seat offered to {allocatedUser.userName} ({allocatedUser.userEmail})
              </p>
              <p className="text-xs text-emerald-800">
                Payment provider refund for previous ticket confirmed. Position #1 claimed.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              <span>14:59 Claim Timer</span>
            </span>
          </div>
        </div>
      )}

      {/* Live Queue Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Queue Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0879E8]" />
              <h3 className="text-sm font-bold text-slate-800">
                Active FCFS Priority Queue ({queue.length} Waitlisted)
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Capacity: {queue.length} / {waitlistCap} (Max 20%)
            </span>
          </div>

          {queue.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              The waitlist queue is currently empty.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {queue.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 flex items-center justify-between hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-[#EAF4FF] text-[#0879E8] font-black text-sm flex items-center justify-center border border-blue-200">
                      #{entry.position}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {entry.userName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {entry.userEmail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <p className="text-[11px] font-semibold text-slate-600">
                        Joined {formatDateTime(entry.joinedAt)}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                        <Mail className="w-3 h-3" />
                        <span>SMTP Notified</span>
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                      WAITING
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Real-Time Audit & SMTP Delivery Log */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#0879E8]" />
              <span>SMTP & Event Dispatch Log</span>
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
              Live Feed
            </span>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {logs.map((log, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="font-semibold">{log.timestamp}</span>
                  <span className="font-bold text-[#0879E8] uppercase">{log.badge}</span>
                </div>
                <p className="font-bold text-slate-800 text-xs">{log.title}</p>
                <p className="text-[11px] text-slate-600 leading-relaxed">{log.detail}</p>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-900 text-xs">
            <p className="font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0879E8]" />
              <span>Concurrency & Overselling Guard</span>
            </p>
            <p className="text-[11px] text-blue-800 mt-1">
              Database transactions isolate seat releases. Double allocations and race conditions are strictly blocked.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
