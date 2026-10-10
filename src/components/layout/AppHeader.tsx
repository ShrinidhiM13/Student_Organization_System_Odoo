"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/context/AuthContext";
import { RoleType } from "@/types";
import { 
  Search, 
  Bell, 
  ShieldCheck, 
  User as UserIcon, 
  ChevronDown,
  Sparkles
} from "lucide-react";

export const AppHeader: React.FC = () => {
  const { user, currentRole, switchRole } = useAuth();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const roles: RoleType[] = [
    "PRESIDENT",
    "TREASURER",
    "EVENT_MANAGER",
    "VOLUNTEER",
    "MEMBER",
    "ADMIN"
  ];

  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Search Input */}
      <div className="flex-1 max-w-md hidden sm:block">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search events, receipts, handovers, members (Ctrl+K)..."
            className="w-full pl-10 pr-4 py-2 bg-[#F4F9FF] border border-[#E2E8F0] rounded-full text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] transition-all"
          />
        </div>
      </div>

      {/* Header Right Actions */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Interactive Role Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EAF4FF] border border-blue-200 text-xs font-bold text-[#102B4C] hover:bg-blue-100/70 transition-all shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span>
            <span>Active Role: <strong className="text-[#0879E8]">{currentRole}</strong></span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {roleDropdownOpen && (
            <div 
              className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-1"
              onMouseLeave={() => setRoleDropdownOpen(false)}
            >
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                <span>Switch Testing Persona</span>
                <Sparkles className="w-3 h-3 text-amber-500" />
              </div>
              {roles.map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    switchRole(r);
                    setRoleDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between hover:bg-blue-50 transition-colors ${
                    currentRole === r ? "text-[#0879E8] bg-blue-50/60 font-bold" : "text-slate-700"
                  }`}
                >
                  <span>{r}</span>
                  {currentRole === r && <ShieldCheck className="w-4 h-4 text-[#0879E8]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF786B] rounded-full"></span>
          </button>

          {notificationsOpen && (
            <div
              className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-50 text-xs"
              onMouseLeave={() => setNotificationsOpen(false)}
            >
              <div className="font-bold text-slate-900 border-b border-slate-100 pb-2 mb-2 flex items-center justify-between">
                <span>Recent System Alerts</span>
                <span className="text-[10px] bg-blue-100 text-[#0879E8] font-bold px-2 py-0.5 rounded-full">3 New</span>
              </div>
              <div className="space-y-2.5">
                <div className="p-2 rounded-lg bg-amber-50 border border-amber-100 text-amber-900">
                  <p className="font-bold">Seat Rescue Offer Dispatched</p>
                  <p className="text-[11px] text-amber-800">Seat offered to Elena Rostova (Queue #1) for Spring Gala.</p>
                </div>
                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-900">
                  <p className="font-bold">Receipt-to-Books OCR Ready</p>
                  <p className="text-[11px] text-emerald-800">New receipt from Office Depot ($145.20) ready for treasurer review.</p>
                </div>
                <div className="p-2 rounded-lg bg-purple-50 border border-purple-100 text-purple-900">
                  <p className="font-bold">Club Memory Handover</p>
                  <p className="text-[11px] text-purple-800">Hannah Vance initiated presidential transition checklist.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Chip */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-[#102B4C] text-[#D8F36A] flex items-center justify-center font-bold text-xs shadow-sm">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : "U"}
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-bold text-slate-900 leading-tight">
              {user?.name || "Marcus Thorne"}
            </p>
            <p className="text-[10px] font-semibold text-slate-500">
              {user?.email || "m.thorne@campus.edu"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
