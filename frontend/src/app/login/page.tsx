"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, ROLE_DEMO_CREDENTIALS } from "@/lib/context/AuthContext";
import { authApi } from "@/lib/api/auth.api";
import { RoleType } from "@/types";
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Mail,
  Lock,
  RefreshCw,
  KeyRound,
  CheckCircle2,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithOtp, quickLoginAsRole } = useAuth();

  // Login Mode: "password" | "otp"
  const [loginMode, setLoginMode] = useState<"password" | "otp">("password");

  // Form Fields
  const [email, setEmail] = useState("member@skyline.org");
  const [password, setPassword] = useState("Skyline@2026");
  const [showPassword, setShowPassword] = useState(false);

  // OTP Login Sub-state: "request" | "verify"
  const [otpStep, setOtpStep] = useState<"request" | "verify">("request");
  const [otpCode, setOtpCode] = useState("");
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Status & Feedback
  const [loading, setLoading] = useState(false);
  const [activeQuickRole, setActiveQuickRole] = useState<RoleType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Standard Password Submit (Staff & Members)
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        router.push("/app");
      } else {
        setErrorMessage(res.error || "Invalid email or password. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Authentication request failed.");
    } finally {
      setLoading(false);
    }
  };

  // OTP Login: Request 6-digit Code
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      const res = await authApi.sendOtp({ email: email.trim().toLowerCase(), type: "LOGIN" });
      if (res.data) {
        setInfoMessage("If an active account exists, a 6-digit login verification code was dispatched to your email.");
        setOtpStep("verify");
        setOtpCooldown(60);
      } else {
        setErrorMessage(res.error || "Failed to dispatch verification code.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Error requesting login code.");
    } finally {
      setLoading(false);
    }
  };

  // OTP Login: Verify 6-digit Code
  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const cleanOtp = otpCode.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMessage("Please enter a valid 6-digit numeric login code.");
      return;
    }

    setLoading(true);

    try {
      const res = await loginWithOtp(email, cleanOtp);
      if (res.success) {
        router.push("/app");
      } else {
        setErrorMessage(res.error || "Invalid or expired login code.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Verification request failed.");
    } finally {
      setLoading(false);
    }
  };

  // Quick Login using Seeded Database Accounts
  const handleQuickRoleSelect = async (cred: (typeof ROLE_DEMO_CREDENTIALS)[0]) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setActiveQuickRole(cred.role);
    setErrorMessage(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      const res = await login(cred.email, cred.password);
      if (res.success) {
        router.push("/app");
      } else {
        setErrorMessage(res.error || "Login failed for seeded development account.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Login failed unexpectedly.");
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth Flow
  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await authApi.getGoogleAuthUrl();
      if (res.data?.authUrl) {
        window.location.href = res.data.authUrl;
      } else {
        setErrorMessage(res.error || "Google OAuth is not configured on this server.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to initiate Google OAuth.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-6 lg:p-8 bg-[#EAF4FF] text-slate-900 antialiased font-sans">
      <main className="w-full max-w-[1080px] min-h-[680px] bg-white rounded-[24px] border border-white shadow-xl overflow-hidden flex flex-col lg:flex-row relative z-10">
        {/* Left Showcase Panel */}
        <section className="lg:w-[42%] w-full bg-gradient-to-b from-[#102B4C] to-[#0A1C33] p-8 lg:p-10 flex flex-col justify-between text-white relative">
          <div>
            <Link href="/" className="flex items-center space-x-2 select-none group">
              <div className="w-9 h-9 rounded-xl bg-[#0879E8] flex items-center justify-center text-white font-bold text-lg">
                S
              </div>
              <div className="text-2xl font-bold tracking-tight">
                <span>Skyline</span>
                <span className="text-[#0879E8]">.</span>
              </div>
            </Link>

            <div className="mt-12 space-y-4">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Single Organization Platform
              </span>
              <h2 className="text-2xl font-black leading-tight text-white">
                Skyline Student Association
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Integrated digital management system for association memberships, dues collections via Razorpay, club elections, and event operations.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-8 border-t border-slate-700/60">
            <div className="flex items-start gap-3 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-[#0879E8] mt-0.5 flex-shrink-0" />
              <span>Role-Based Access Control enforcing staff and member privilege boundaries.</span>
            </div>
            <div className="flex items-start gap-3 text-xs text-slate-300">
              <KeyRound className="w-4 h-4 text-[#0879E8] mt-0.5 flex-shrink-0" />
              <span>Redis-backed HMAC-SHA256 OTP verification and token rotation.</span>
            </div>
          </div>
        </section>

        {/* Right Authentication Panel */}
        <section className="lg:w-[58%] w-full bg-white p-7 lg:p-10 flex flex-col justify-between">
          <div>
            <header className="mb-4">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Sign In to Skyline</h1>
              <p className="text-xs text-slate-500 mt-1">
                Access your organization account, dues standing, and campus leadership console.
              </p>
            </header>

            {/* Error & Info Alerts */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {infoMessage && (
              <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
                <span>{infoMessage}</span>
              </div>
            )}

            {/* Login Mode Switcher */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center mb-5" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={loginMode === "password"}
                onClick={() => {
                  setLoginMode("password");
                  setErrorMessage(null);
                  setInfoMessage(null);
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  loginMode === "password"
                    ? "bg-white text-[#0879E8] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Password Login</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={loginMode === "otp"}
                onClick={() => {
                  setLoginMode("otp");
                  setOtpStep("request");
                  setErrorMessage(null);
                  setInfoMessage(null);
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  loginMode === "otp"
                    ? "bg-white text-[#0879E8] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>One-Time Code (OTP)</span>
              </button>
            </div>

            {/* TAB 1: PASSWORD LOGIN (STAFF & MEMBERS) */}
            {loginMode === "password" && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@skyline.org"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter account password"
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying Credentials...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 2: OTP LOGIN (PASSWORDLESS MEMBER AUTH) */}
            {loginMode === "otp" && (
              <div className="space-y-4">
                {otpStep === "request" ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Registered Member Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="member@skyline.org"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        We will send a 6-digit login verification code to your registered email.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Dispatching Code...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Login Verification Code</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 text-center">
                        Enter 6-Digit Code Sent to {email}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="123456"
                        autoFocus
                        className="w-full px-3.5 py-2.5 text-center tracking-[0.4em] font-mono text-lg font-bold rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || otpCode.length !== 6}
                      className="w-full py-3 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Validating Code...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Verify & Sign In</span>
                        </>
                      )}
                    </button>

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setOtpStep("request")}
                        className="text-[11px] text-slate-500 hover:text-slate-700 underline"
                      >
                        Change email address
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Google OAuth Option */}
            <div className="my-4">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-[11px] font-bold text-slate-400 uppercase">
                  Or Continue With
                </span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 hover:border-slate-300 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-all shadow-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google Account</span>
              </button>
            </div>

            {/* Development Accounts Strip (Real MySQL Credentials) */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Development Accounts (Seeded in MySQL):
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {ROLE_DEMO_CREDENTIALS.map((cred) => (
                  <button
                    key={cred.role}
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickRoleSelect(cred)}
                    className={`text-left p-2 rounded-xl border text-xs transition-all ${
                      activeQuickRole === cred.role
                        ? "bg-[#0879E8] text-white border-[#0879E8]"
                        : "bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="font-bold text-[11px] truncate">
                      {cred.badge}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        activeQuickRole === cred.role ? "text-blue-100" : "text-slate-500"
                      }`}
                    >
                      {cred.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <footer className="pt-4 text-center text-xs text-slate-500 border-t border-slate-100">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-bold text-[#0879E8] hover:underline">
              Register Here
            </Link>
          </footer>
        </section>
      </main>
    </div>
  );
}
