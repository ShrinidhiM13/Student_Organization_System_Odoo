"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { RoleType } from "@/types";
import {
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Mail,
  Key,
  CheckCircle2,
  Lock,
  User,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, switchRole } = useAuth();
  const [authMode, setAuthMode] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [email, setEmail] = useState("m.thorne@campus.edu");
  const [password, setPassword] = useState("••••••••");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleType>("PRESIDENT");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, selectedRole);
    router.push("/app");
  };

  const handleSendOtp = () => {
    if (!email) return;
    setOtpSent(true);
    setOtp("482910"); // Pre-fill realistic demo OTP
  };

  return (
    <div className="min-h-screen bg-[#EAF4FF] flex items-center justify-center p-4 sm:p-6">
      {/* Split Auth Container */}
      <div className="bg-white rounded-3xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Promo Graphic Panel */}
        <div className="bg-[#102B4C] p-8 sm:p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-[#0879E8]/30 rounded-full blur-3xl pointer-events-none"></div>

          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#D8F36A]">
                <Layers className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Skyline<span className="text-[#0879E8]">.</span>
              </span>
            </Link>

            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#D8F36A] text-[#102B4C] inline-block mb-3">
              One Unified Campus System
            </span>
            <h2 className="text-3xl font-black text-white leading-tight">
              Unlock Your Campus Organization.
            </h2>
            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              Access the executive console for event check-in, automated Seat Rescue waitlists, OCR receipt auditing, and leadership memory handovers.
            </p>
          </div>

          <div className="pt-8 border-t border-slate-800/80 space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-white font-bold">
              <ShieldCheck className="w-4 h-4 text-[#D8F36A]" />
              <span>Campus Single Sign-On (SSO) Ready</span>
            </div>
            <p className="text-[11px]">
              Protected with Redis token blocklists, passwordless email OTP, and single-organization RBAC governance.
            </p>
          </div>
        </div>

        {/* Right Interactive Login Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-black text-[#102B4C]">Sign In</h3>
              <Link href="/" className="text-xs font-bold text-slate-500 hover:text-slate-800">
                Cancel
              </Link>
            </div>

            {/* Persona Role Selector Tabs */}
            <div className="mb-5 p-1 rounded-xl bg-slate-100 flex gap-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole("PRESIDENT");
                  setEmail("m.thorne@campus.edu");
                }}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  selectedRole === "PRESIDENT"
                    ? "bg-white text-[#102B4C] shadow-sm font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Officer / President
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole("TREASURER");
                  setEmail("alex.chen@campus.edu");
                }}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  selectedRole === "TREASURER"
                    ? "bg-white text-[#102B4C] shadow-sm font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Treasurer
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole("MEMBER");
                  setEmail("devon.v@campus.edu");
                }}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  selectedRole === "MEMBER"
                    ? "bg-white text-[#102B4C] shadow-sm font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Student Member
              </button>
            </div>

            {/* Auth Mode Toggle */}
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-3">
              <span>Authentication Method:</span>
              <button
                type="button"
                onClick={() => setAuthMode(authMode === "PASSWORD" ? "OTP" : "PASSWORD")}
                className="text-[#0879E8] font-bold hover:underline"
              >
                {authMode === "PASSWORD" ? "Switch to Passwordless OTP →" : "Use Password →"}
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Campus Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>
              </div>

              {authMode === "PASSWORD" ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">
                      One-Time Password (OTP)
                    </label>
                    {!otpSent && (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="text-[11px] font-bold text-[#0879E8] hover:underline"
                      >
                        Send OTP Code
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder={otpSent ? "Code sent (e.g. 482910)" : "Click 'Send OTP Code' first"}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-extrabold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>Enter as {selectedRole}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
            Don't have an account yet?{" "}
            <Link href="/register" className="font-bold text-[#0879E8] hover:underline">
              Register as New Student Member
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
