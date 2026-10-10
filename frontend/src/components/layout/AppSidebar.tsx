"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Users,
  Calendar,
  Ticket,
  ShoppingBag,
  Megaphone,
  BarChart2,
  Settings,
  Sparkles,
  Receipt,
  BookOpen,
  History,
  Plus,
  Flag,
  Award,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

export const AppSidebar: React.FC = () => {
  const pathname = usePathname();
  const [specialFeaturesOpen, setSpecialFeaturesOpen] = useState(true);

  const navItems = [
    { label: "Overview", href: "/app", icon: Home, exact: true },
    { label: "Discover Clubs", href: "/app/members", icon: Compass },
    { label: "My Memberships", href: "/app/members", icon: Users },
    { label: "Events & Workshops", href: "/app/events", icon: Calendar },
    { label: "My Tickets", href: "/app/events", icon: Ticket, badge: "2" },
    { label: "Campus Store", href: "/app/merchandise", icon: ShoppingBag },
    { label: "Announcements", href: "/app/announcements", icon: Megaphone },
    { label: "Financial Ledger", href: "/app/finances", icon: BarChart2 },
  ];

  const specialFeatures = [
    { label: "Seat Rescue", href: "/app/seat-rescue", icon: Sparkles, tag: "Live" },
    { label: "Receipt-to-Books", href: "/app/receipt-to-books", icon: Receipt, tag: "OCR" },
    { label: "Editorial & Blog", href: "/app/editorial", icon: BookOpen, tag: "v1.2" },
    { label: "Club Memory", href: "/app/club-memory", icon: History, tag: "Archive" },
  ];

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <aside
      className="w-[272px] shrink-0 bg-[#F4F9FF] border border-[#D5E6FA] rounded-3xl p-4 flex flex-col justify-between shadow-sm select-none"
      data-purpose="left-navigation"
    >
      {/* Top Section: Logo, Action Button & Nav Menu */}
      <div className="flex flex-col">
        {/* Brand Logo Header */}
        <div className="flex items-center justify-between px-2 pt-1 pb-4">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0879E8] to-blue-400 flex items-center justify-center text-white shadow-sm font-black text-lg group-hover:scale-105 transition-transform">
              C
            </div>
            <div className="flex items-baseline">
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Skyline<span className="text-[#0879E8] text-2xl leading-none">.</span>
              </span>
            </div>
          </Link>
        </div>

        {/* Prominent Call-to-Action Pill Button */}
        <div className="my-2">
          <Link
            href="/app/events"
            className="w-full py-2.5 px-4 bg-white border border-purple-200 text-purple-700 hover:text-purple-800 font-semibold text-sm rounded-full shadow-pill-glow flex items-center justify-center gap-2 hover:border-purple-300 transition-all group"
          >
            <Plus className="w-4 h-4 text-purple-600 group-hover:rotate-90 transition-transform duration-200" />
            <span>Join or Create Club</span>
          </Link>
        </div>

        {/* Navigation Links Menu */}
        <nav className="mt-3 flex flex-col space-y-1" data-purpose="sidebar-menu">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  active
                    ? "bg-slate-200/80 text-slate-900 font-bold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon className={`w-5 h-5 ${active ? "text-[#0879E8]" : "text-slate-500"}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold bg-[#0879E8] text-white rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {/* Collapsible Special Features Submenu */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setSpecialFeaturesOpen(!specialFeaturesOpen)}
              className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors"
            >
              <span>Special Features</span>
              {specialFeaturesOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {specialFeaturesOpen && (
              <div className="space-y-1 mt-1 pl-1">
                {specialFeatures.map((feat) => {
                  const active = pathname.startsWith(feat.href);
                  const Icon = feat.icon;
                  return (
                    <Link
                      key={feat.label}
                      href={feat.href}
                      className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? "bg-purple-100/80 text-purple-900 font-bold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-purple-600" />
                        <span>{feat.label}</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                        {feat.tag}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Bottom Promotional Cards Section */}
      <div className="flex flex-col space-y-2.5 pt-4" data-purpose="sidebar-promo-cards">
        {/* Promo Card 1: Register Student Club */}
        <Link
          href="/app/members"
          className="p-3 bg-white border border-[#E2EDF9] rounded-2xl flex items-center justify-between hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="pr-2">
            <h4 className="text-xs font-bold text-slate-800 leading-snug group-hover:text-[#0879E8] transition-colors">
              Register Your Student Club
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">Get funded &amp; recruit members</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-blue-600 shadow-sm">
            <Flag className="w-4 h-4" />
          </div>
        </Link>

        {/* Promo Card 2: Volunteer Portal */}
        <Link
          href="/app/fundraising"
          className="p-3 bg-gradient-to-r from-purple-50/70 to-blue-50/70 border border-purple-100 rounded-2xl flex items-center justify-between hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="pr-2">
            <h4 className="text-xs font-bold text-slate-800 leading-snug group-hover:text-purple-700 transition-colors">
              Event Volunteer Portal
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">Earn activity credits &amp; certificates</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-purple-100/80 border border-purple-200 flex items-center justify-center shrink-0 text-purple-600 shadow-sm">
            <Award className="w-4 h-4" />
          </div>
        </Link>
      </div>
    </aside>
  );
};
