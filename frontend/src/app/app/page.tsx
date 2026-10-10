"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { SeatRescueModal } from "@/components/special-features/SeatRescueModal";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import { MOCK_EXPENSES } from "@/lib/mocks/expenses.mock";
import { formatCurrency } from "@/lib/utils/formatters";
import {
  Zap,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Receipt,
  BookOpen,
  History,
  ArrowRight,
  Users,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Calendar,
} from "lucide-react";

export default function AppDashboardOverview() {
  const { currentRole, user } = useAuth();
  const [seatRescueModalOpen, setSeatRescueModalOpen] = useState(false);
  const [selectedEventForModal, setSelectedEventForModal] = useState(MOCK_EVENTS[0]);
  const [registeredEvents, setRegisteredEvents] = useState<string[]>([]);

  const handleRegister = (eventName: string) => {
    if (!registeredEvents.includes(eventName)) {
      setRegisteredEvents([...registeredEvents, eventName]);
    }
  };

  const categories = [
    {
      title: "Technical Clubs",
      count: "18 Societies",
      emoji: "💻",
      bg: "bg-[#EBF4FE]",
      border: "border-[#D5E7FC]",
      textColor: "group-hover:text-[#0879E8]",
    },
    {
      title: "Cultural Fests",
      count: "4 Megafests",
      emoji: "🎭",
      bg: "bg-[#F6EEFF]",
      border: "border-[#E9D7FD]",
      textColor: "group-hover:text-purple-600",
    },
    {
      title: "Hackathons",
      count: "6 Open Regs",
      emoji: "⚡",
      bg: "bg-[#E6F8F3]",
      border: "border-[#C5EFE3]",
      textColor: "group-hover:text-emerald-600",
    },
    {
      title: "Workshops",
      count: "12 Certified",
      emoji: "📜",
      bg: "bg-[#FFF6EB]",
      border: "border-[#FFE7C7]",
      textColor: "group-hover:text-amber-600",
    },
    {
      title: "Sports & Gaming",
      count: "8 Tournaments",
      emoji: "🏆",
      bg: "bg-[#EFF6FF]",
      border: "border-[#DAE8FE]",
      textColor: "group-hover:text-blue-600",
    },
    {
      title: "Social Initiatives",
      count: "NSS & Rotaract",
      emoji: "🤝",
      bg: "bg-[#F0FDF4]",
      border: "border-[#DCFCE7]",
      textColor: "group-hover:text-green-600",
    },
    {
      title: "Literature & Arts",
      count: "Debate & Canvas",
      emoji: "🎨",
      bg: "bg-[#FFF1F2]",
      border: "border-[#FFE4E6]",
      textColor: "group-hover:text-rose-600",
    },
  ];

  return (
    <div className="space-y-9" data-purpose="dashboard-view">
      {/* BEGIN: HeroHeadlineSection */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" data-purpose="hero-banner">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Make Your Campus <span className="text-[#0879E8]">Life Count!</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover, organize, and participate in verified university clubs and collegiate events.
          </p>
        </div>

        {/* Activity Summary Badge */}
        <div className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-semibold shadow-xs">
          <Zap className="w-4 h-4 text-purple-600 animate-pulse" />
          <span>52 Active Clubs • 14 Upcoming Events</span>
        </div>
      </section>
      {/* END: HeroHeadlineSection */}

      {/* BEGIN: CategoryCardsRow */}
      <section data-purpose="category-navigation">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-3.5">
          {categories.map((cat) => (
            <Link
              key={cat.title}
              href="/app/events"
              className={`category-card p-3.5 rounded-2xl ${cat.bg} border ${cat.border} flex flex-col items-center text-center group cursor-pointer`}
            >
              <span className={`text-xs font-semibold text-slate-800 ${cat.textColor} transition-colors`}>
                {cat.title}
              </span>
              <div className="my-3.5 w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                {cat.emoji}
              </div>
              <span className="text-[11px] text-slate-500">{cat.count}</span>
            </Link>
          ))}
        </div>
      </section>
      {/* END: CategoryCardsRow */}

      {/* BEGIN: FeaturedEventsSection */}
      <section className="pt-2 relative" data-purpose="featured-events-carousel">
        {/* Section Title with Bright Blue Vertical Pill Marker */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-6 bg-[#0879E8] rounded-full"></div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Featured Events</h2>
          </div>
          <Link
            href="/app/events"
            className="text-xs font-bold text-[#0879E8] hover:text-blue-700 flex items-center gap-1 group"
          >
            <span>View All Events</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Grid of 4 Large Vertical Event Poster Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Poster 1: Campus Hackathon 2026 */}
          <div className="poster-card rounded-3xl overflow-hidden border border-slate-200/90 shadow-card-soft bg-white flex flex-col justify-between h-[450px] relative">
            <div className="relative h-56 bg-gradient-to-b from-blue-900 via-indigo-900 to-slate-900 p-5 text-white flex flex-col justify-between overflow-hidden">
              <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-blue-500/20 rounded-full blur-2xl"></div>
              <div className="flex items-center justify-between z-10">
                <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                  Coding Society
                </span>
                <span className="text-xs bg-amber-400 text-slate-900 font-extrabold px-2 py-0.5 rounded-full">
                  ₹1.5 Lakh Pool
                </span>
              </div>
              <div className="z-10">
                <p className="text-[11px] font-semibold text-blue-300 uppercase tracking-widest">
                  Annual Tech Sprint
                </p>
                <h3 className="text-xl font-black leading-tight tracking-tight mt-1 text-white">
                  CAMPUS HACKATHON 2026
                </h3>
                <p className="text-xs text-slate-300 mt-1">36 Hours • Build The Future</p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between bg-white">
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📅</span>
                  <span>Oct 24 - 26, 2026 • Main Audi</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">👥</span>
                  <span>Teams of 2-4 • Free Food &amp; Swags</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">🎓</span>
                  <span>Mentors from Google &amp; Microsoft</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Registration</div>
                  <div className="text-sm font-bold text-emerald-600">Free for Students</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRegister("CAMPUS HACKATHON 2026")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    registeredEvents.includes("CAMPUS HACKATHON 2026")
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {registeredEvents.includes("CAMPUS HACKATHON 2026") ? "Registered ✓" : "Register Now"}
                </button>
              </div>
            </div>
          </div>

          {/* Poster 2: Pulse 2026 Fest */}
          <div className="poster-card rounded-3xl overflow-hidden border border-slate-200/90 shadow-card-soft bg-white flex flex-col justify-between h-[450px] relative">
            <div className="relative h-56 bg-gradient-to-tr from-rose-950 via-rose-900 to-amber-900 p-5 text-white flex flex-col justify-between overflow-hidden">
              <div className="absolute -right-6 -top-6 w-36 h-36 bg-rose-500/25 rounded-full blur-xl"></div>
              <div className="flex items-center justify-between z-10">
                <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                  Arts Council
                </span>
                <span className="text-xs bg-rose-500 text-white font-extrabold px-2 py-0.5 rounded-full">
                  Pro-Nite
                </span>
              </div>
              <div className="z-10">
                <p className="text-[11px] font-semibold text-rose-300 uppercase tracking-widest">
                  Inter-College Gala
                </p>
                <h3 className="text-xl font-black leading-tight tracking-tight mt-1 text-white">
                  PULSE 2026 FEST
                </h3>
                <p className="text-xs text-rose-200 mt-1">Live Bands, Dance Battles &amp; Food</p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between bg-white">
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📅</span>
                  <span>Nov 05 - 07, 2026 • Open Amphitheater</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">🎸</span>
                  <span>Headliner: The Local Train</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">🎟️</span>
                  <span>College ID required at entrance</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Pass Type</div>
                  <div className="text-sm font-bold text-rose-600">Student Pass (0₹)</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRegister("PULSE 2026 FEST")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    registeredEvents.includes("PULSE 2026 FEST")
                      ? "bg-emerald-600 text-white"
                      : "bg-rose-600 hover:bg-rose-700 text-white"
                  }`}
                >
                  {registeredEvents.includes("PULSE 2026 FEST") ? "Pass Claimed ✓" : "Grab Passes"}
                </button>
              </div>
            </div>
          </div>

          {/* Poster 3: AI & Robotics Bootcamp */}
          <div className="poster-card rounded-3xl overflow-hidden border border-slate-200/90 shadow-card-soft bg-white flex flex-col justify-between h-[450px] relative">
            <div className="relative h-56 bg-gradient-to-b from-purple-950 via-purple-900 to-indigo-950 p-5 text-white flex flex-col justify-between overflow-hidden">
              <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-purple-500/20 rounded-full blur-2xl"></div>
              <div className="flex items-center justify-between z-10">
                <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                  Robotics Club
                </span>
                <span className="text-xs bg-purple-400 text-purple-950 font-extrabold px-2 py-0.5 rounded-full">
                  Hardware Kit
                </span>
              </div>
              <div className="z-10">
                <p className="text-[11px] font-semibold text-purple-300 uppercase tracking-widest">
                  Hands-On Immersion
                </p>
                <h3 className="text-xl font-black leading-tight tracking-tight mt-1 text-white">
                  AI &amp; ROBOTICS BOOTCAMP
                </h3>
                <p className="text-xs text-purple-200 mt-1">Autonomous Drones &amp; Neural Nets</p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between bg-white">
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📅</span>
                  <span>Oct 30, 2026 • Robotics Lab 4</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">🤖</span>
                  <span>Includes ESP32 &amp; Sensor Kit</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📜</span>
                  <span>Certificate signed by Dean Academics</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Seat Left</div>
                  <div className="text-sm font-bold text-purple-700">12 Seats Remaining</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRegister("AI & ROBOTICS BOOTCAMP")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    registeredEvents.includes("AI & ROBOTICS BOOTCAMP")
                      ? "bg-emerald-600 text-white"
                      : "bg-purple-600 hover:bg-purple-700 text-white"
                  }`}
                >
                  {registeredEvents.includes("AI & ROBOTICS BOOTCAMP") ? "Reserved ✓" : "Reserve Seat"}
                </button>
              </div>
            </div>
          </div>

          {/* Poster 4: Campus Startup Expo & Pitch */}
          <div className="poster-card rounded-3xl overflow-hidden border border-slate-200/90 shadow-card-soft bg-white flex flex-col justify-between h-[450px] relative">
            <div className="relative h-56 bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 p-5 text-slate-900 flex flex-col justify-between overflow-hidden">
              <div className="absolute -right-8 -top-8 w-36 h-36 bg-white/30 rounded-full blur-xl"></div>
              <div className="flex items-center justify-between z-10">
                <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 bg-black/10 backdrop-blur-md rounded-full border border-black/10 text-slate-900">
                  E-Cell
                </span>
                <span className="text-xs bg-slate-900 text-white font-extrabold px-2 py-0.5 rounded-full">
                  ₹5 Lakh Grant
                </span>
              </div>
              <div className="z-10">
                <p className="text-[11px] font-bold text-amber-900 uppercase tracking-widest">
                  Incubation Day
                </p>
                <h3 className="text-xl font-black leading-tight tracking-tight mt-1 text-slate-950">
                  STARTUP EXPO &amp; PITCH
                </h3>
                <p className="text-xs text-amber-900 mt-1">Pitch to Alumni Angel Investors</p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between bg-white">
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📅</span>
                  <span>Nov 12, 2026 • Innovation Atrium</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">💼</span>
                  <span>20 Shortlisted Student Startups</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">🤝</span>
                  <span>Networking with Seed VC Partners</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Eligibility</div>
                  <div className="text-sm font-bold text-amber-700">All Dept Students</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRegister("STARTUP EXPO & PITCH")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    registeredEvents.includes("STARTUP EXPO & PITCH")
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-500 hover:bg-amber-600 text-slate-950"
                  }`}
                >
                  {registeredEvents.includes("STARTUP EXPO & PITCH") ? "Applied ✓" : "Apply as Team"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* END: FeaturedEventsSection */}

      {/* BEGIN: ExecutiveSpecialFeaturesBanner */}
      <section className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#0879E8]/10 text-[#0879E8] flex items-center justify-center font-bold">
              ⚡
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Skyline Executive Control &amp; Specialized Features
              </h3>
              <p className="text-xs text-slate-500">
                Live automated workflows configured for single-organization student administration.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Active Persona:</span>
            <span className="px-2.5 py-1 rounded-full bg-blue-100 text-[#0879E8] text-xs font-bold">
              {currentRole}
            </span>
          </div>
        </div>

        {/* 4 Specialized Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Feature 1: Seat Rescue */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Special Feature 1
              </span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Seat Rescue (FCFS)</h4>
              <p className="text-xs text-slate-500 mt-1">
                20% capacity waitlist cap with auto-claim 15 min expiry for sold-out events.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const soldOut = MOCK_EVENTS.find((e) => e.status === "SOLD_OUT") || MOCK_EVENTS[0];
                setSelectedEventForModal(soldOut);
                setSeatRescueModalOpen(true);
              }}
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Open Waitlist Modal
            </button>
          </div>

          {/* Feature 2: Receipt-to-Books */}
          <Link
            href="/app/receipt-to-books"
            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3 hover:border-emerald-300 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Special Feature 2
              </span>
              <Receipt className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                Receipt-to-Books OCR
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                OCR document audit with automated duplicate expense warning flags.
              </p>
            </div>
            <div className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <span>View OCR Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Feature 3: Editorial Studio */}
          <Link
            href="/app/editorial"
            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3 hover:border-purple-300 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                Special Feature 3
              </span>
              <BookOpen className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                Editorial &amp; Archives
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Rich Markdown articles, members-only visibility, and version snapshot history.
              </p>
            </div>
            <div className="text-xs font-bold text-purple-600 flex items-center gap-1">
              <span>Open Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Feature 4: Club Memory */}
          <Link
            href="/app/club-memory"
            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3 hover:border-blue-300 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                Special Feature 4
              </span>
              <History className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#0879E8] transition-colors">
                Club Memory &amp; Handover
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Multi-year institutional memory with sign-off checklists and open discrepancy logs.
              </p>
            </div>
            <div className="text-xs font-bold text-[#0879E8] flex items-center gap-1">
              <span>Inspect Archives</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      </section>
      {/* END: ExecutiveSpecialFeaturesBanner */}

      {/* Seat Rescue Modal */}
      {seatRescueModalOpen && (
        <SeatRescueModal
          event={selectedEventForModal}
          isOpen={seatRescueModalOpen}
          onClose={() => setSeatRescueModalOpen(false)}
        />
      )}
    </div>
  );
}
