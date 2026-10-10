"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { RoleType } from "@/types";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [roleType, setRoleType] = useState<"STUDENT" | "ADMIN">("STUDENT");
  const [email, setEmail] = useState("student@university.edu");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (role: "STUDENT" | "ADMIN") => {
    setRoleType(role);
    if (role === "STUDENT") {
      setEmail("student@university.edu");
    } else {
      setEmail("m.thorne@campus.edu");
    }
  };

  const handleGoogleOneTap = () => {
    setLoading(true);
    setTimeout(() => {
      login("alex.morgan@campus.edu", "MEMBER");
      router.push("/app");
    }, 400);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const assignedRole: RoleType = roleType === "ADMIN" ? "PRESIDENT" : "MEMBER";
    setTimeout(() => {
      login(email, assignedRole);
      router.push("/app");
    }, 400);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-6 lg:p-8 bg-[#EAF4FF] text-slate-900 antialiased font-sans">
      {/* Main Authentication Card */}
      <main
        className="w-full max-w-[1080px] min-h-[720px] bg-white rounded-[24px] border border-white shadow-card-elevated overflow-hidden flex flex-col lg:flex-row relative z-10"
        data-purpose="auth-container"
      >
        {/* Left Showcase Panel */}
        <section
          className="lg:w-[44%] w-full bg-gradient-to-b from-[#FFF2D6] via-[#FFDE8A] to-[#FFBF3F] p-8 lg:p-9 flex flex-col justify-between relative overflow-hidden carousel-pattern"
          data-purpose="promo-carousel-panel"
        >
          {/* Top Bar: Logo & Navigation Dots */}
          <div className="flex items-center justify-between z-10">
            <Link href="/" className="flex items-center space-x-2 select-none group" data-purpose="brand-logo">
              <div className="w-9 h-9 rounded-xl bg-[#102B4C] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <span className="text-white font-extrabold text-lg leading-none">c</span>
              </div>
              <div className="text-2xl font-bold tracking-tight">
                <span className="text-[#102B4C]">Skyline</span>
                <span className="text-[#0879E8]">.</span>
              </div>
            </Link>

            {/* Carousel Slide Indicators */}
            <div className="flex items-center space-x-1.5 bg-black/10 px-2.5 py-1.5 rounded-full backdrop-blur-sm" data-purpose="carousel-dots">
              <span className="w-5 h-2 bg-[#102B4C] rounded-full transition-all duration-300" title="Slide 1 (Active)"></span>
              <span className="w-2 h-2 bg-white/70 rounded-full hover:bg-white cursor-pointer transition-all" title="Slide 2"></span>
              <span className="w-2 h-2 bg-white/70 rounded-full hover:bg-white cursor-pointer transition-all" title="Slide 3"></span>
            </div>
          </div>

          {/* Center Feature Showcase: Trophy, Club Badges & Activity Cards */}
          <div className="my-auto py-6 relative flex flex-col items-center justify-center z-10" data-purpose="interactive-graphic-showcase">
            {/* Trophy & Central Achievement Graphic */}
            <div className="relative w-64 h-64 flex items-center justify-center">
              {/* Background Glow Halo */}
              <div className="absolute inset-0 bg-white/50 rounded-full blur-2xl transform scale-90"></div>

              {/* Central Trophy Illustration Icon */}
              <div className="relative z-10 w-32 h-32 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-200 border-4 border-white shadow-xl flex items-center justify-center transform hover:rotate-2 transition-transform">
                <svg className="w-16 h-16 text-[#102B4C] drop-shadow" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 5h-2V3a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v2H5a3 3 0 0 0-3 3v2a4 4 0 0 0 4 4h.28A6.01 6.01 0 0 0 11 17.91V20H9a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2h-2v-2.09A6.01 6.01 0 0 0 17.72 14H18a4 4 0 0 0 4-4V8a3 3 0 0 0-3-3zM4 10V8a1 1 0 0 1 1-1h2v4a2 2 0 0 1-2-2zm16 0a2 2 0 0 1-2 2h-1V7h2a1 1 0 0 1 1 1v2z"></path>
                </svg>
              </div>

              {/* Floating Badge 1: Coding Club */}
              <div className="absolute -top-1 -right-2 bg-white rounded-2xl p-2.5 shadow-lg border border-amber-100 flex items-center space-x-2 animate-pulse" style={{ animationDuration: "4s" }}>
                <div className="w-7 h-7 rounded-lg bg-blue-100 text-[#0879E8] flex items-center justify-center font-bold text-xs">
                  &lt;/&gt;
                </div>
                <div className="text-left pr-1">
                  <p className="text-[11px] font-bold text-[#102B4C] leading-none">Coding Club</p>
                  <p className="text-[9px] text-gray-500 mt-0.5">850+ active</p>
                </div>
              </div>

              {/* Floating Badge 2: HackNIT 5.0 */}
              <div className="absolute bottom-3 -right-3 bg-white rounded-2xl p-2.5 shadow-lg border border-amber-100 flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-bold">
                  ⚡
                </div>
                <div className="text-left pr-1">
                  <p className="text-[11px] font-bold text-[#102B4C] leading-none">HackNIT 5.0</p>
                  <span className="inline-block mt-0.5 px-1.5 py-0.2 bg-emerald-100 text-emerald-800 text-[8px] font-bold rounded">Live Regs</span>
                </div>
              </div>

              {/* Floating Badge 3: Robotics Club */}
              <div className="absolute top-8 -left-4 bg-white rounded-2xl p-2.5 shadow-lg border border-amber-100 flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">
                  🤖
                </div>
                <div className="text-left pr-1">
                  <p className="text-[11px] font-bold text-[#102B4C] leading-none">Robotics Lab</p>
                  <p className="text-[9px] text-gray-500 mt-0.5">Workshop Sun</p>
                </div>
              </div>

              {/* Floating Badge 4: Cultural Fest */}
              <div className="absolute -bottom-2 -left-2 bg-white rounded-2xl p-2.5 shadow-lg border border-amber-100 flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">
                  🎭
                </div>
                <div className="text-left pr-1">
                  <p className="text-[11px] font-bold text-[#102B4C] leading-none">Fest &apos;26</p>
                  <p className="text-[9px] text-gray-500 mt-0.5">Annual Fest</p>
                </div>
              </div>
            </div>

            {/* Student Community Counter Pill */}
            <div className="mt-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/80 shadow-md flex items-center space-x-2.5">
              <div className="flex -space-x-1.5 overflow-hidden">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-500 text-white font-bold text-[10px] ring-2 ring-white">AM</span>
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-emerald-500 text-white font-bold text-[10px] ring-2 ring-white">SL</span>
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-purple-500 text-white font-bold text-[10px] ring-2 ring-white">RK</span>
              </div>
              <span className="text-xs font-bold text-[#102B4C]">Join 4.8k+ Students</span>
            </div>
          </div>

          {/* Slide Content Bottom Card */}
          <div className="bg-white/95 backdrop-blur rounded-2xl p-5 border border-white shadow-lg text-center z-10" data-purpose="carousel-slide-content">
            <h2 className="text-lg font-bold text-[#102B4C] leading-tight">Your Campus. Your Community.</h2>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
              Find your people, discover 50+ clubs, and make every semester memorable.
            </p>
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-center space-x-1.5 text-[11px] font-semibold text-[#0879E8]">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              </svg>
              <span>Connect &amp; Lead across 50+ Student Clubs</span>
            </div>
          </div>
        </section>

        {/* Right Auth Panel */}
        <section className="lg:w-[56%] w-full bg-white p-8 lg:p-11 flex flex-col justify-between" data-purpose="auth-form-container">
          <div>
            {/* Heading Block */}
            <header className="mb-5">
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome Back!</h1>
              <p className="text-sm text-gray-500 mt-1">Log in to continue your campus journey and manage your club activities.</p>
            </header>

            {/* User Role Switcher Tabs */}
            <div className="bg-gray-100/90 p-1 rounded-xl flex items-center mb-6" data-purpose="role-segmented-tab" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={roleType === "STUDENT"}
                onClick={() => handleRoleChange("STUDENT")}
                className={`flex-1 py-2 text-xs md:text-sm font-semibold rounded-lg smooth-transition flex items-center justify-center space-x-1.5 ${
                  roleType === "STUDENT"
                    ? "bg-white text-[#0879E8] shadow-role-active font-bold"
                    : "text-gray-600 hover:text-slate-900"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a10.912 10.912 0 01.35 2.146 1 1 0 001.996-.134 8.91 8.91 0 00-.28-1.74l2.29.982a1 1 0 00.788 0l7-3a1 1 0 000-1.84l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.76zM15 14.222V10.12l1.69-.723c.092 1.25.176 2.512.25 3.76a1 1 0 01-.89.89 8.969 8.969 0 00-1.05.174z"></path>
                </svg>
                <span>I&apos;m a Student</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={roleType === "ADMIN"}
                onClick={() => handleRoleChange("ADMIN")}
                className={`flex-1 py-2 text-xs md:text-sm font-semibold rounded-lg smooth-transition flex items-center justify-center space-x-1.5 ${
                  roleType === "ADMIN"
                    ? "bg-white text-[#0879E8] shadow-role-active font-bold"
                    : "text-gray-600 hover:text-slate-900"
                }`}
              >
                <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path clipRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm3 1h6v4H7V5zm8 8v2h1v-2h-1zm-2-2H7v4h6v-4zm2 0h1V9h-1v2zm-8-2h6V7H7v2z" fillRule="evenodd"></path>
                </svg>
                <span>I&apos;m a Club Leader / Admin</span>
              </button>
            </div>

            {/* Google Login Option with preview user chip */}
            <div className="mb-5" data-purpose="social-login">
              <button
                type="button"
                onClick={handleGoogleOneTap}
                className="w-full flex items-center justify-between px-4 py-2.5 border border-gray-300 hover:border-gray-400 rounded-xl bg-white hover:bg-gray-50/80 shadow-sm smooth-transition group cursor-pointer"
              >
                <div className="flex items-center space-x-3 text-left overflow-hidden">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-amber-800 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    AM
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 leading-tight group-hover:text-[#0879E8]">Continue as Alex Morgan</p>
                    <p className="text-[11px] text-gray-500 truncate">alex.morgan@campus.edu</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5 pl-2 flex-shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path>
                  </svg>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
              </button>
            </div>

            {/* Divider Line */}
            <div className="relative my-5 flex items-center justify-center">
              <div className="border-t border-gray-200 w-full"></div>
              <span className="bg-white px-3 text-xs font-medium text-gray-400 uppercase tracking-wider absolute">OR</span>
            </div>

            {/* Credentials Form */}
            <form onSubmit={handleSubmit} className="space-y-4" data-purpose="credentials-form">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5" htmlFor="campus-email">
                  College or Student Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="campus-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu or club@campus.edu"
                  required
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] transition outline-none placeholder:text-gray-400 text-slate-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-800" htmlFor="campus-password">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <a href="#forgot" className="text-xs font-semibold text-[#0879E8] hover:underline">
                    Forgot Password?
                  </a>
                </div>
                <div className="relative">
                  <input
                    id="campus-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] transition outline-none placeholder:text-gray-400 text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#0879E8] focus:ring-[#0879E8] cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs text-gray-600 cursor-pointer">
                  Keep me logged in on this device
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#0879E8] hover:bg-[#0665c4] text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? "Logging in..." : "Log In to CampusHub"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Footer Block */}
          <div className="mt-6 pt-5 border-t border-gray-100 text-center space-y-2">
            <p className="text-xs text-gray-500">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-semibold text-[#0879E8] hover:underline">
                Sign Up
              </Link>
            </p>
            <p className="text-[11px] text-gray-400 leading-normal">
              By logging in, you agree to the CampusHub{" "}
              <Link href="/terms" className="underline hover:text-gray-600">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-gray-600">
                Campus Privacy Policy
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
