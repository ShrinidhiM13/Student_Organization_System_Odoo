"use client";

import React, { useState } from "react";
import { HandoverPackage, HistoricalRecord } from "@/types";
import { MOCK_HANDOVER_PACKAGES, MOCK_HISTORICAL_RECORDS } from "@/lib/mocks/club-memory.mock";
import { HandoverChecklist } from "@/components/special-features/HandoverChecklist";
import { formatDate } from "@/lib/utils/formatters";
import {
  History,
  FolderArchive,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  FileText,
  DollarSign,
  Users,
  Sparkles,
} from "lucide-react";

export default function ClubMemoryPage() {
  const [packages, setPackages] = useState<HandoverPackage[]>(MOCK_HANDOVER_PACKAGES);
  const [selectedRole, setSelectedRole] = useState<"PRESIDENT" | "TREASURER">("PRESIDENT");
  const [activeTab, setActiveTab] = useState<"HANDOVER" | "HISTORICAL_SEARCH">("HANDOVER");
  const [searchYear, setSearchYear] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const currentPkg = packages.find((p) => p.role === selectedRole) || packages[0];

  const handleUpdateHandover = (updated: HandoverPackage) => {
    setPackages((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const filteredHistory = MOCK_HISTORICAL_RECORDS.filter((r) => {
    const matchesYear = searchYear === "ALL" || r.academicYear === searchYear;
    const matchesQuery =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesYear && matchesQuery;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-900">
              Special Feature 4
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Governance & Continuity
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Club Memory & Handover System
          </h1>
          <p className="text-xs text-slate-600">
            Preserve organizational memory, manage officer transitions, and navigate multi-year historical records.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200">
          <button
            onClick={() => setActiveTab("HANDOVER")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "HANDOVER"
                ? "bg-white text-[#102B4C] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Active Officer Transition
          </button>
          <button
            onClick={() => setActiveTab("HISTORICAL_SEARCH")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "HISTORICAL_SEARCH"
                ? "bg-white text-[#102B4C] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5 text-[#0879E8]" />
            <span>Multi-Year Archives</span>
          </button>
        </div>
      </div>

      {activeTab === "HANDOVER" ? (
        <div className="space-y-6">
          {/* Handover Role Selector Pills */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-2">Transition Role:</span>
            <button
              onClick={() => setSelectedRole("PRESIDENT")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedRole === "PRESIDENT"
                  ? "bg-[#102B4C] text-[#D8F36A] shadow-md"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              Presidential Handover (Hannah V. → Marcus T.)
            </button>
            <button
              onClick={() => setSelectedRole("TREASURER")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedRole === "TREASURER"
                  ? "bg-[#102B4C] text-[#D8F36A] shadow-md"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              Treasury Books Handover (Alex C. → Elena R.)
            </button>
          </div>

          {/* Interactive Handover Checklist Component */}
          <HandoverChecklist
            handover={currentPkg}
            onUpdateHandover={handleUpdateHandover}
          />
        </div>
      ) : (
        /* Multi-Year Historical Archives Search Explorer */
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search historical events, budgets, minutes across academic years..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8]"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Academic Year:</span>
                <select
                  value={searchYear}
                  onChange={(e) => setSearchYear(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white focus:outline-none focus:border-[#0879E8]"
                >
                  <option value="ALL">All Academic Years</option>
                  <option value="2025-2026">AY 2025-2026</option>
                  <option value="2024-2025">AY 2024-2025</option>
                  <option value="2023-2024">AY 2023-2024</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredHistory.map((rec) => (
              <div
                key={rec.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 hover:border-slate-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#102B4C] text-[#D8F36A]">
                    {rec.type}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    AY {rec.academicYear} • {rec.semester}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{rec.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{rec.summary}</p>

                {rec.keyMetrics && (
                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                    {Object.entries(rec.keyMetrics).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-slate-400 capitalize block">{k}:</span>
                        <span className="font-bold text-slate-800">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
