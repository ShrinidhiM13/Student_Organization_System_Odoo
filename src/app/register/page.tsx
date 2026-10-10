"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { Layers, ArrowRight, CheckCircle2, Mail, User, Key, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, "MEMBER");
    setSubmitted(true);
    setTimeout(() => {
      router.push("/app");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#EAF4FF] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-xl bg-[#102B4C] flex items-center justify-center text-[#D8F36A]">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl text-[#102B4C]">
              Skyline<span className="text-[#0879E8]">.</span>
            </span>
          </Link>
          <h2 className="text-2xl font-black text-[#102B4C]">Join Skyline</h2>
          <p className="text-xs text-slate-500">
            Register your student membership for campus discounts and voting rights.
          </p>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Welcome to Skyline!</h3>
            <p className="text-xs text-slate-500">
              Account created. Initializing your student dashboard...
            </p>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Elena Rostova"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Campus Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@campus.edu"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student ID Number
              </label>
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="STU-92318"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Create Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white font-extrabold text-xs shadow-md transition-all"
            >
              Complete Registration & Access Console
            </button>
          </form>
        )}

        <div className="pt-2 text-center text-xs text-slate-500">
          Already a registered member?{" "}
          <Link href="/login" className="font-bold text-[#0879E8] hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
