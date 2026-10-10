"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { authApi } from "@/lib/api/auth.api";
import {
  Layers,
  CheckCircle2,
  AlertCircle,
  Mail,
  User,
  Lock,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { setSessionFromAuthResult } = useAuth();

  // Registration Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step Management: "form" | "otp"
  const [step, setStep] = useState<"form" | "otp">("form");

  // OTP Verification State
  const [otp, setOtp] = useState("");
  const [cooldownRemaining, setCooldownRemaining] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Status & Feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Cooldown countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === "otp" && cooldownRemaining > 0) {
      setCanResend(false);
      timer = setTimeout(() => {
        setCooldownRemaining((prev) => prev - 1);
      }, 1000);
    } else if (step === "otp" && cooldownRemaining === 0) {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [step, cooldownRemaining]);

  // Stage 1: Submit Initial Registration
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please re-enter.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage("Password must include at least one uppercase letter, one lowercase letter, and one number.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await authApi.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.data) {
        setSuccessMessage(res.data.message || "Registration initiated. Verification code sent.");
        setStep("otp");
        setCooldownRemaining(60);
      } else {
        setErrorMessage(res.error || "Registration failed. An account with this email may already exist.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "An unexpected error occurred during registration.");
    } finally {
      setIsLoading(false);
    }
  };

  // Stage 2: Submit 6-digit OTP Verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMessage("Please enter a valid 6-digit numeric verification code.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await authApi.verifyEmail({
        email: email.trim().toLowerCase(),
        otp: cleanOtp,
      });

      if (res.data && res.data.user && res.data.tokens) {
        setSuccessMessage("Email verified successfully! Initializing your student session...");
        setSessionFromAuthResult(res.data);
        setTimeout(() => {
          router.push("/app");
        }, 1000);
      } else {
        setErrorMessage(res.error || "Invalid or expired verification code.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Verification request failed.");
    } finally {
      setIsLoading(false);
    }
  };

  // Resend Verification Code
  const handleResendOtp = async () => {
    if (!canResend) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      const res = await authApi.resendVerification(email.trim().toLowerCase());
      if (res.data) {
        setSuccessMessage("A fresh 6-digit verification code has been dispatched to your email.");
        setCooldownRemaining(60);
        setCanResend(false);
      } else {
        setErrorMessage(res.error || "Failed to resend code. Please try again shortly.");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Error contacting verification service.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EAF4FF] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-xl p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-xl bg-[#102B4C] flex items-center justify-center text-white">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl text-[#102B4C]">
              Skyline<span className="text-[#0879E8]">.</span>
            </span>
          </Link>
          <h2 className="text-2xl font-black text-[#102B4C]">
            {step === "form" ? "Create Member Account" : "Verify Email Address"}
          </h2>
          <p className="text-xs text-slate-500">
            {step === "form"
              ? "Register for verified student access, voting rights, and club activities."
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>

        {/* Feedback Alerts */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span className="font-semibold">{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        {/* STAGE 1: REGISTRATION FORM */}
        {step === "form" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Elena Rostova"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Campus Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@campus.edu"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Create Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Submitting Details...</span>
                </>
              ) : (
                <>
                  <span>Continue to Email Verification</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STAGE 2: 6-DIGIT OTP VERIFICATION */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 text-center">
                Six-Digit Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                autoFocus
                className="w-full px-3.5 py-3 text-center tracking-[0.5em] font-mono text-xl font-black rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
              />
              <p className="text-[11px] text-slate-400 text-center mt-1.5">
                Code expires in 15 minutes. Maximum 5 attempts allowed.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full py-3.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify Email & Complete Registration</span>
                </>
              )}
            </button>

            {/* Resend Cooldown Strip */}
            <div className="pt-2 text-center text-xs">
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="font-bold text-[#0879E8] hover:underline"
                >
                  Resend Verification Code
                </button>
              ) : (
                <span className="text-slate-400">
                  Resend code available in {cooldownRemaining}s
                </span>
              )}
            </div>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setStep("form")}
                className="text-[11px] text-slate-500 hover:text-slate-700 underline"
              >
                Change registration details
              </button>
            </div>
          </form>
        )}

        <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
          Already a registered member?{" "}
          <Link href="/login" className="font-bold text-[#0879E8] hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
