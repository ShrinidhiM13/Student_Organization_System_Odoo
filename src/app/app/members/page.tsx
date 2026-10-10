"use client";

import React, { useState } from "react";
import { User } from "@/types";
import { MOCK_MEMBERS } from "@/lib/mocks/members.mock";
import {
  Users,
  QrCode,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  ShieldCheck,
  Calendar,
  Sparkles,
} from "lucide-react";

export default function MembersManagementPage() {
  const [members, setMembers] = useState<User[]>(MOCK_MEMBERS);
  const [search, setSearch] = useState("");
  const [qrInput, setQrInput] = useState("");
  const [qrScanResult, setQrScanResult] = useState<{
    success: boolean;
    user?: User;
    message: string;
  } | null>(null);

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.studentId?.toLowerCase().includes(search.toLowerCase()) ||
      m.membershipId?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSimulateQrScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrInput) return;

    const matched = members.find(
      (m) =>
        m.studentId?.toLowerCase() === qrInput.toLowerCase() ||
        m.membershipId?.toLowerCase() === qrInput.toLowerCase() ||
        m.email.toLowerCase() === qrInput.toLowerCase()
    );

    if (matched) {
      if (matched.membershipStatus === "ACTIVE") {
        setQrScanResult({
          success: true,
          user: matched,
          message: `Active Member Verified! Welcome, ${matched.name}. Benefits and event discounts apply.`,
        });
      } else {
        setQrScanResult({
          success: false,
          user: matched,
          message: `Membership Inactive or Expired for ${matched.name}. Dues renewal required.`,
        });
      }
    } else {
      setQrScanResult({
        success: false,
        message: `No student membership found for code "${qrInput}". Not a registered club member.`,
      });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-900">
              Core Module
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Community Management
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Member Directory & QR Check-In
          </h1>
          <p className="text-xs text-slate-600">
            Track student registrations, dues status, benefits, and verify memberships in seconds at event doors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            142 Total Members
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Interactive QR Door Validator */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#0879E8]" />
              <span>Door Check-in QR Simulator</span>
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
              Live Validator
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Scan a student's mobile QR code or enter their Student ID / Membership ID to verify their active membership in under a second.
          </p>

          <form onSubmit={handleSimulateQrScan} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student ID or Membership Card ID
              </label>
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="e.g. STU-89210 or SKY-2026-001"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Verify & Check In</span>
            </button>
          </form>

          {/* Quick Preset Buttons for Test Demo */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <span className="text-[10px] font-bold uppercase text-slate-400">
              Try Sample IDs:
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setQrInput("STU-89210")}
                className="text-[11px] font-mono px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700"
              >
                STU-89210 (Active)
              </button>
              <button
                type="button"
                onClick={() => setQrInput("STU-81093")}
                className="text-[11px] font-mono px-2 py-1 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-700"
              >
                STU-81093 (Expired)
              </button>
            </div>
          </div>

          {/* Scan Result */}
          {qrScanResult && (
            <div
              className={`p-4 rounded-2xl text-xs space-y-2 animate-in fade-in ${
                qrScanResult.success
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                  : "bg-red-50 border border-red-200 text-red-900"
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {qrScanResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                )}
                <span>{qrScanResult.success ? "Check-in Approved" : "Check-in Blocked"}</span>
              </div>
              <p className="text-[11px] leading-relaxed">{qrScanResult.message}</p>
              {qrScanResult.user && (
                <div className="pt-2 border-t border-emerald-200/60 text-[11px]">
                  <strong>ID:</strong> {qrScanResult.user.membershipId} • <strong>Status:</strong> {qrScanResult.user.membershipStatus}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Members Directory List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student name, ID, or email..."
                className="w-full pl-9 pr-3.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0879E8]"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#102B4C] text-[#D8F36A] font-bold flex items-center justify-center text-xs flex-shrink-0">
                    {member.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 text-xs">{member.name}</p>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                        {member.studentId}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{member.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <span className="text-[10px] font-bold text-slate-400 block">
                      Card #{member.membershipId}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600">
                      Valid through {member.membershipValidUntil || "2027-05-31"}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                      member.membershipStatus === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {member.membershipStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
