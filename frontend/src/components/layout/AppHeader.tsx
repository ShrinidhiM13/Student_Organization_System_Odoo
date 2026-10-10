"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { RoleType } from "@/types";
import { Search, HelpCircle, Shield, ChevronDown, Check } from "lucide-react";

export const AppHeader: React.FC = () => {
  const { user, currentRole, switchRole } = useAuth();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const roles: RoleType[] = [
    "PRESIDENT",
    "TREASURER",
    "EVENT_MANAGER",
    "VOLUNTEER",
    "MEMBER",
    "ADMIN",
  ];

  return (
    <header
      className="h-[74px] border-b border-slate-100 px-6 sm:px-8 flex items-center justify-between shrink-0 bg-white"
      data-purpose="top-header"
    >
      {/* Center Search Bar Container */}
      <div className="w-full max-w-[440px]">
        <div className="relative flex items-center">
          <span className="absolute left-4 text-slate-400 pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </span>
          <input
            className="w-full bg-slate-50/80 hover:bg-slate-50 focus:bg-white text-slate-700 placeholder-slate-400 text-sm pl-11 pr-4 py-2.5 rounded-full border border-slate-200/90 focus:border-[#0879E8] focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            placeholder="Search clubs, events, workshops, tickets..."
            type="text"
          />
        </div>
      </div>

      {/* Right Header Action Controls */}
      <div className="flex items-center gap-4">
        {/* Help / Guidelines Icon */}
        <Link
          href="/about"
          aria-label="Campus Guidelines Help"
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
        >
          <HelpCircle className="w-5 h-5" />
        </Link>

        {/* Club Admin Portal Pill Button */}
        <button
          type="button"
          onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
        >
          <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">
            🛡️
          </span>
          <span>Club Admin Portal</span>
          <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-[#0879E8] text-[10px] font-bold">
            {currentRole}
          </span>
        </button>

        {/* Student Profile Avatar Chip with Role Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="flex items-center gap-2.5 pl-2 border-l border-slate-200 cursor-pointer text-left focus:outline-none"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#0879E8] to-indigo-500 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-white">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : "AM"}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-900 leading-tight">
                {user?.name || "Alex Morgan"}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">
                B.Tech CS • Year 3
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {/* Persona Switcher Dropdown */}
          {roleDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-1"
              onMouseLeave={() => setRoleDropdownOpen(false)}
            >
              <div className="px-3 py-1.5 border-b border-slate-100 mb-1">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Switch Active Persona
                </p>
              </div>

              {roles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    switchRole(role);
                    setRoleDropdownOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-xs font-semibold flex items-center justify-between hover:bg-slate-50 transition-colors ${
                    currentRole === role ? "text-[#0879E8] font-bold bg-blue-50/50" : "text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{role}</span>
                  </div>
                  {currentRole === role && <Check className="w-3.5 h-3.5 text-[#0879E8]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
