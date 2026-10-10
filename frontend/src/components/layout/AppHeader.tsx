"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { Search, HelpCircle, Shield, ChevronDown, LogOut, User as UserIcon, ExternalLink } from "lucide-react";

export const AppHeader: React.FC = () => {
  const router = useRouter();
  const { user, currentRole, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  const getInitials = (name?: string) => {
    if (!name) return "SSA";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    router.push("/login");
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case "PRESIDENT":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "TREASURER":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "EVENT_MANAGER":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "VOLUNTEER":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "ADMIN":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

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

        {/* Current Active Role Pill Badge */}
        <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold">
          <Shield className="w-3.5 h-3.5 text-[#0879E8]" />
          <span>Portal:</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRoleBadgeStyle(currentRole)}`}>
            {currentRole}
          </span>
        </div>

        {/* Student Profile Avatar Chip with Details Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 pl-2 border-l border-slate-200 cursor-pointer text-left focus:outline-none"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#0879E8] to-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-white">
                {getInitials(user?.name)}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-900 leading-tight">
                {user?.name || "Aarav Sharma"}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">
                {user?.studentId ? `${user.studentId} • ` : ""}
                <span className="capitalize">{currentRole.toLowerCase().replace("_", " ")}</span>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {/* Genuine User Profile Dropdown (No Impersonation) */}
          {profileOpen && (
            <div
              className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-3 px-4 z-50 animate-in fade-in slide-in-from-top-1"
              onMouseLeave={() => setProfileOpen(false)}
            >
              {/* User Bio Header */}
              <div className="pb-3 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900 leading-tight">{user?.name || "Aarav Sharma"}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{user?.email || "president@skyline.org"}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRoleBadgeStyle(currentRole)}`}>
                    {currentRole}
                  </span>
                  <span className="text-[10px] text-slate-400">• Authenticated</span>
                </div>
              </div>

              {/* Account Quick Links */}
              <div className="py-2 space-y-1 border-b border-slate-100">
                <Link
                  href="/app/members"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  <span>My Student Profile</span>
                </Link>
                <Link
                  href="/login"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center justify-between px-2 py-1.5 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50/50 rounded-lg transition-colors font-medium"
                >
                  <span>Switch Account / Demo Roles</span>
                  <ExternalLink className="w-3 h-3 text-blue-500" />
                </Link>
              </div>

              {/* Real Logout Action */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>Log Out of Session</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
