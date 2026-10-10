"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import {
  Layers,
  LayoutDashboard,
  Users,
  Calendar,
  Sparkles,
  Receipt,
  BookOpen,
  History,
  ShoppingBag,
  Target,
  DollarSign,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";

export const AppSidebar: React.FC = () => {
  const pathname = usePathname();
  const { currentRole } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const mainNav = [
    { label: "Dashboard", href: "/app", icon: LayoutDashboard },
    { label: "Members & QR", href: "/app/members", icon: Users },
    { label: "Events & Tickets", href: "/app/events", icon: Calendar },
    { label: "Merchandise", href: "/app/merchandise", icon: ShoppingBag },
    { label: "Fundraisers & Tasks", href: "/app/fundraising", icon: Target },
    { label: "Financial Ledger", href: "/app/finances", icon: DollarSign },
    { label: "Announcements", href: "/app/announcements", icon: Megaphone },
  ];

  const specialFeaturesNav = [
    {
      label: "Seat Rescue",
      href: "/app/seat-rescue",
      icon: Sparkles,
      badge: "Feature 1",
      badgeColor: "bg-amber-100 text-amber-800",
    },
    {
      label: "Receipt-to-Books",
      href: "/app/receipt-to-books",
      icon: Receipt,
      badge: "Feature 2",
      badgeColor: "bg-emerald-100 text-emerald-800",
    },
    {
      label: "Editorial & Archives",
      href: "/app/editorial",
      icon: BookOpen,
      badge: "Feature 3",
      badgeColor: "bg-purple-100 text-purple-800",
    },
    {
      label: "Club Memory",
      href: "/app/club-memory",
      icon: History,
      badge: "Feature 4",
      badgeColor: "bg-blue-100 text-blue-800",
    },
  ];

  return (
    <aside
      className={`relative flex flex-col border-r border-[#E2E8F0] bg-[#F4F9FF] transition-all duration-300 z-30 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#E2E8F0]">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-[#102B4C] flex items-center justify-center text-[#D8F36A] flex-shrink-0 shadow-sm">
            <Layers className="w-5 h-5" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight text-[#102B4C]">
                Skyline<span className="text-[#0879E8]">.</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Console
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Core Navigation */}
        <div>
          {!collapsed && (
            <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Management
            </p>
          )}
          <nav className="space-y-1">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-[#0879E8] text-white shadow-sm"
                      : "text-slate-700 hover:bg-white hover:text-[#0879E8]"
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-slate-500"}`} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Special Features Nav */}
        <div>
          {!collapsed && (
            <div className="px-3 flex items-center justify-between mb-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Special Features
              </p>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#102B4C] text-[#D8F36A]">
                4/4
              </span>
            </div>
          )}
          <nav className="space-y-1">
            {specialFeaturesNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-[#102B4C] text-[#D8F36A] shadow-sm font-bold"
                      : "text-slate-800 hover:bg-white hover:text-[#102B4C]"
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-[#D8F36A]" : "text-[#0879E8]"}`} />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && (
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Return Link */}
      <div className="p-3 border-t border-[#E2E8F0]">
        <Link
          href="/"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-colors ${
            collapsed ? "justify-center" : ""
          }`}
          title="Back to Public Website"
        >
          <ExternalLink className="w-4 h-4 text-slate-400" />
          {!collapsed && <span>Public Website</span>}
        </Link>
      </div>
    </aside>
  );
};
