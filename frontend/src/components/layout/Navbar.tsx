"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { RoleType } from "@/types";
import { 
  Menu, 
  X, 
  Layers, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  User as UserIcon,
  ChevronDown
} from "lucide-react";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, currentRole, switchRole, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const navLinks = [
    { label: "Overview", href: "/" },
    { label: "Features", href: "/features" },
    { label: "Events & Archives", href: "/events" },
    { label: "Blog & Stories", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const roles: RoleType[] = ["PRESIDENT", "TREASURER", "EVENT_MANAGER", "VOLUNTEER", "MEMBER", "GUEST"];

  return (
    <header className="sticky top-0 z-50 bg-[#F4F9FF]/90 backdrop-blur-md border-b border-[#E2E8F0] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand Identity */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#102B4C] flex items-center justify-center text-[#D8F36A] shadow-md group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-[#102B4C]">
                  Skyline<span className="text-[#0879E8]">.</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#102B4C] text-[#D8F36A]">
                  OS
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 hidden sm:block">
                Student Organization System
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? "text-[#0879E8] bg-blue-50/80"
                      : "text-slate-700 hover:text-[#0879E8] hover:bg-white/60"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action & Role Switcher */}
          <div className="hidden md:flex items-center gap-3">
            {/* Interactive Demo Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] shadow-sm text-xs font-semibold text-[#102B4C] hover:border-[#0879E8] transition-colors"
                title="Switch demo role to test different permissions"
              >
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span>
                <span>Role: <strong className="text-[#0879E8]">{currentRole}</strong></span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {roleDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50"
                  onMouseLeave={() => setRoleDropdownOpen(false)}
                >
                  <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    Switch Test Persona
                  </div>
                  {roles.map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        switchRole(r);
                        setRoleDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between hover:bg-blue-50 transition-colors ${
                        currentRole === r ? "text-[#0879E8] bg-blue-50/50" : "text-slate-700"
                      }`}
                    >
                      <span>{r}</span>
                      {currentRole === r && <ShieldCheck className="w-3.5 h-3.5 text-[#0879E8]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dashboard / Auth Links */}
            <Link
              href="/app"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#102B4C] hover:bg-[#0b1e35] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all"
            >
              <span>Management Console</span>
              <ArrowRight className="w-4 h-4 text-[#D8F36A]" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/app"
              className="px-3 py-1.5 rounded-lg bg-[#102B4C] text-[#D8F36A] text-xs font-bold"
            >
              Console
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-800 hover:bg-blue-50"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3">
              Switch Test Role:
            </div>
            <div className="grid grid-cols-3 gap-1 px-1">
              {roles.map((r) => (
                <button
                  key={r}
                  onClick={() => switchRole(r)}
                  className={`text-[11px] font-bold px-2 py-1.5 rounded-lg border text-center transition-all ${
                    currentRole === r
                      ? "bg-[#102B4C] text-[#D8F36A] border-[#102B4C]"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <Link
              href="/app"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center mt-3 py-3 rounded-xl bg-[#0879E8] text-white font-bold text-sm shadow-md"
            >
              Enter Management Console
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
