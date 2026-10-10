"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { SeatRescueModal } from "@/components/special-features/SeatRescueModal";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import {
  Zap,
  ArrowRight,
  Calendar,
  MapPin,
  Check,
  ChevronDown,
  ChevronRight,
  Ticket,
  Compass,
  Award,
} from "lucide-react";

export default function HomePage() {
  const { isAuthenticated, currentRole } = useAuth();
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [seatRescueModalOpen, setSeatRescueModalOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>("evt-gala-2026");

  const soldOutGala = MOCK_EVENTS.find((e) => e.status === "SOLD_OUT") || MOCK_EVENTS[0];

  // Category filter
  const filteredEvents = MOCK_EVENTS.filter((evt) => {
    if (activeCategory === "ALL") return true;
    if (activeCategory === "MUSIC") return evt.category === "Social" || evt.category === "Gala";
    if (activeCategory === "WORKSHOPS") return evt.category === "Workshop" || evt.category === "Academic";
    if (activeCategory === "HACKATHONS") return evt.category === "Competition";
    if (activeCategory === "CULTURAL") return evt.category === "Fundraiser" || evt.category === "Social";
    return true;
  });

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  const faqs = [
    {
      q: "Who is eligible to join the Skyline Student Organization System?",
      a: "Skyline is open to all currently enrolled undergraduate and postgraduate students with a valid college enrollment. Faculty advisors, student council executives, and club heads also receive specialized administrative clearance through their institutional roles.",
    },
    {
      q: "How does the Seat Rescue waitlist automation work for sold-out events?",
      a: "When high-demand galas or hackathons reach capacity, our automated Seat Rescue engine activates an algorithmic First-Come, First-Served waitlist strictly capped at 20% of the venue size. If an attendee cancels, an instant refund processes and the freed ticket is allocated with a 15-minute countdown claim token via SMTP email.",
    },
    {
      q: "What membership benefits are included in the ₹499 All-Access Pass?",
      a: "The ₹499 semester pass grants unrestricted access to all student union events, early-bird ticket releases, 20% discounts on official apparel, voting privileges during annual executive board elections, and certified leadership portfolio logging in Club Memory.",
    },
    {
      q: "Can I explore campus events and join student clubs with a Free Account?",
      a: "Yes! The Free Account (₹0) allows any student to browse upcoming campus schedules, RSVP for open mixers and tech talks, and participate as an active member in up to 2 student clubs.",
    },
    {
      q: "How do event ticketing and digital entry verification work at the door?",
      a: "When you join or RSVP for an event, an encrypted digital QR ticket is generated on your mobile pass. Volunteer organizers use the built-in Skyline QR scanner to validate attendees in under 2 seconds at venue entrances.",
    },
    {
      q: "How does the Receipt-to-Books reimbursement system assist club organizers?",
      a: "Volunteers and committee chairs can snap smartphone photos of paper receipts. DeepSeek OCR automatically itemizes prices and vendor dates. The Treasurer reviews duplicate warnings and posts approved claims directly to the double-entry ledger without paperwork.",
    },
    {
      q: "What is Club Memory and how does it protect leadership handovers?",
      a: "Every academic year, outgoing officers complete transition audits covering bank credentials, sponsor agreements, and past event balance sheets. Dual sign-off between incoming and outgoing leaders prevents lost knowledge across graduating cohorts.",
    },
    {
      q: "What is the cancellation and refund policy for paid tickets and memberships?",
      a: "Paid memberships can be refunded within the first 14 days of each academic semester. Event ticket refunds follow our transparent Seat Rescue guidelines, allowing verified attendees to cancel up to 24 hours prior to the event start.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#111c2d] font-sans antialiased selection:bg-[#0073E6]/20 selection:text-[#0073E6]">
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="flex justify-between items-center w-full px-6 md:px-10 max-w-7xl mx-auto h-20">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#0073E6] flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-[#111c2d]">
                Skyline<span className="text-[#0073E6]">.</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-blue-50 text-[#0073E6] border border-blue-200/70">
                Student Hub
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#events" className="hover:text-[#0073E6] transition-colors">
              Events
            </a>
            <a href="#benefits" className="hover:text-[#0073E6] transition-colors">
              Benefits
            </a>
            <a href="#pricing" className="hover:text-[#0073E6] transition-colors">
              Pricing
            </a>
            <a href="#how-it-works" className="hover:text-[#0073E6] transition-colors">
              How It Works
            </a>
            <a href="#faq" className="hover:text-[#0073E6] transition-colors">
              FAQs
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                href="/app"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-[#111c2d] hover:border-[#0073E6]/50 transition-all shadow-xs"
              >
                <span>Console: {currentRole}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0073E6]" />
              </Link>
            ) : (
              <Link
                href="/app"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#111c2d] hover:bg-slate-100 transition-all"
              >
                <span>Member Console</span>
              </Link>
            )}

            <Link
              href="/register"
              className="bg-[#0073E6] text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm hover:bg-[#005bb5] transition-all transform active:scale-95 flex items-center gap-1.5 shadow-blue-500/20"
            >
              <span>Join Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full overflow-hidden">
        {/* 2. Hero Section - Covers Viewport with Campus Background Image */}
        <section className="relative min-h-[calc(100vh-5rem)] flex flex-col justify-center items-center py-6 sm:py-8 px-6 md:px-10 max-w-7xl mx-auto text-center">
          {/* Authentic College Campus Photography Background */}
          <div
            className="absolute inset-0 bg-cover bg-center -z-20 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=2000&q=80')",
            }}
          />
          {/* Frosted Light Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/92 via-[#f9f9ff]/85 to-[#f9f9ff] -z-10 pointer-events-none" />

          {/* Ambient Radial Lighting */}
          <div className="absolute inset-0 -z-10 flex items-center justify-center opacity-40 pointer-events-none">
            <div className="w-[520px] h-[520px] bg-blue-200/40 rounded-full blur-[130px]" />
            <div className="w-[420px] h-[420px] bg-sky-200/30 rounded-full blur-[110px]" />
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#111c2d] max-w-3xl mb-3 leading-[1.15]">
            Your campus life{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0073E6] via-[#2563EB] to-[#4F46E5]">
              deserves more.
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mb-6 leading-relaxed">
            Discover college music nights, hackathons, cultural festivals, and a verified community of builders, creators, and campus leaders at Skyline.
          </p>

          {/* Hero Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full justify-center mb-8">
            <Link
              href="/register"
              className="w-full sm:w-auto bg-[#0073E6] text-white px-8 py-3.5 rounded-xl text-sm font-bold shadow-md hover:bg-[#005bb5] transition-all transform active:scale-98 flex items-center justify-center gap-2 shadow-blue-500/25"
            >
              <span>Join Skyline Today</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="#events"
              className="w-full sm:w-auto bg-white/90 backdrop-blur-sm text-[#111c2d] border border-slate-200 px-8 py-3.5 rounded-xl text-sm font-semibold hover:bg-blue-50/50 hover:border-[#0073E6]/40 transition-all flex items-center justify-center gap-2 shadow-xs"
            >
              <Calendar className="w-4 h-4 text-[#0073E6]" />
              <span>Explore Events</span>
            </a>
          </div>

          {/* Authentic College Event Imagery Collage - Proportioned to cover viewport */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-5xl">
            {/* Card 1: Community */}
            <div className="relative h-44 sm:h-48 md:h-52 rounded-xl overflow-hidden group border border-slate-200 bg-white shadow-md">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111c2d]/90 via-[#111c2d]/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-0.5">
                  Community
                </span>
                <h3 className="text-base font-bold text-white">
                  Collaborative Spaces &amp; Lounges
                </h3>
                <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                  Connect across student chapters and study guilds.
                </p>
              </div>
            </div>

            {/* Card 2: Cultural / Nightlife */}
            <div className="relative h-44 sm:h-48 md:h-52 md:-mt-3 rounded-xl overflow-hidden group border border-blue-200 bg-white shadow-xl z-10">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111c2d]/90 via-[#111c2d]/40 to-transparent" />
              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold text-[#0073E6] border border-blue-200/50 shadow-xs">
                Live Campus Music
              </div>
              <div className="absolute bottom-4 left-4 right-4 text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-0.5">
                  Nightlife &amp; Culture
                </span>
                <h3 className="text-base font-bold text-white">
                  Annual Spring Gala 2026
                </h3>
                <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                  Live jazz, ballroom dining, and Seat Rescue waitlist.
                </p>
              </div>
            </div>

            {/* Card 3: Hackathons & Labs */}
            <div className="relative h-44 sm:h-48 md:h-52 rounded-xl overflow-hidden group border border-slate-200 bg-white shadow-md">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111c2d]/90 via-[#111c2d]/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block mb-0.5">
                  Innovation
                </span>
                <h3 className="text-base font-bold text-white">
                  Hackathons &amp; Product Labs
                </h3>
                <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                  36 hours of software builds with ₹50,000 cash prizes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Student Membership Benefits / Value Proposition */}
        <section className="py-20 px-6 md:px-10 max-w-7xl mx-auto" id="benefits">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0073E6] block mb-2">
              Value Proposition
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111c2d] mb-4">
              Everything you need to own your college journey
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Engineered from the ground up to eliminate administrative chaos and maximize memorable experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Benefit 1 */}
            <div className="bg-white border border-slate-200 p-8 rounded-2xl relative group hover:border-[#0073E6]/50 transition-all shadow-sm hover:shadow-md">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#0073E6] mb-6 group-hover:bg-[#0073E6] group-hover:text-white transition-colors">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111c2d] mb-3">
                Discover What's Happening
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Never miss out on student showcases, guest speaker series, or weekend mixers with real-time campus feeds tailored to your engineering and design interests.
              </p>
            </div>

            {/* Benefit 2 */}
            <div className="bg-white border border-slate-200 p-8 rounded-2xl relative group hover:border-sky-500/50 transition-all shadow-sm hover:shadow-md">
              <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center text-sky-600 mb-6 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                <Ticket className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111c2d] mb-3">
                Get More Out of Every Event
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Unlock VIP priority seating, 20% discounts on ticket drops, exclusive merchandise access, and automated Seat Rescue waitlist allocation whenever attendees cancel.
              </p>
            </div>

            {/* Benefit 3 */}
            <div className="bg-white border border-slate-200 p-8 rounded-2xl relative group hover:border-indigo-500/50 transition-all shadow-sm hover:shadow-md">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111c2d] mb-3">
                Lead &amp; Build Your Portfolio
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Earn verified leadership credentials recorded permanently in Club Memory. Direct messaging with club leads ensures seamless project handovers and executive continuity.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Upcoming Events (Unstop-Inspired) */}
        <section
          className="py-20 px-6 md:px-10 max-w-7xl mx-auto bg-slate-50/80 rounded-3xl border border-slate-200/80 my-8 shadow-xs"
          id="events"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#0073E6] block mb-2">
                Campus Schedule
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111c2d]">
                Upcoming Campus Events
              </h2>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {[
                { label: "All Events", key: "ALL" },
                { label: "Music & Social", key: "MUSIC" },
                { label: "Workshops", key: "WORKSHOPS" },
                { label: "Hackathons", key: "HACKATHONS" },
              ].map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    activeCategory === cat.key
                      ? "bg-[#0073E6] text-white shadow-sm"
                      : "bg-white text-slate-600 hover:text-[#111c2d] border border-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Event Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredEvents.map((evt) => {
              const isSoldOut = evt.status === "SOLD_OUT";
              return (
                <div
                  key={evt.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col group hover:border-[#0073E6]/50 transition-all shadow-sm hover:shadow-md"
                >
                  {/* Card Image */}
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={evt.coverImage}
                      alt={evt.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />

                    {/* Tag pill */}
                    <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-bold text-[#0073E6] border border-slate-200 shadow-xs">
                      {evt.category}
                    </span>

                    {/* Pricing Badge in INR */}
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-extrabold shadow-xs ${
                        isSoldOut
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-[#0073E6] text-white"
                      }`}
                    >
                      {isSoldOut ? "Sold Out" : evt.ticketTiers?.[0]?.price ? `₹${evt.ticketTiers[0].price * 10}` : "Free RSVP"}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex flex-col flex-grow">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                      <Calendar className="w-3.5 h-3.5 text-[#0073E6]" />
                      <span>{new Date(evt.startDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", weekday: "short" })}</span>
                    </div>

                    <h3 className="text-base font-bold text-[#111c2d] mb-2 group-hover:text-[#0073E6] transition-colors line-clamp-1">
                      {evt.title}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed mb-4 flex-grow line-clamp-2">
                      {evt.description}
                    </p>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1 truncate max-w-[140px]">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                        <span className="truncate">{evt.venue.split(",")[0]}</span>
                      </span>

                      {isSoldOut ? (
                        <button
                          onClick={() => {
                            setSelectedEventId(evt.id);
                            setSeatRescueModalOpen(true);
                          }}
                          className="text-[#0073E6] font-bold hover:underline flex items-center gap-0.5"
                        >
                          <span>Seat Rescue</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <Link
                          href={`/events/${evt.id}`}
                          className="text-[#0073E6] font-bold hover:underline flex items-center gap-0.5"
                        >
                          <span>Join Event</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Membership Pricing in Indian Rupees (₹) */}
        <section className="py-20 px-6 md:px-10 max-w-7xl mx-auto" id="pricing">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0073E6] block mb-2">
              Membership Tiers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111c2d] mb-4">
              Choose Your Campus Tier
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Start exploring for free or unlock the full Skyline experience with all-access membership privileges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Starter Tier */}
            <div className="bg-white border border-slate-200 p-8 rounded-3xl flex flex-col justify-between hover:border-slate-300 transition-all shadow-sm hover:shadow-md">
              <div>
                <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">
                  Campus Explorer
                </span>
                <h3 className="text-2xl font-bold text-[#111c2d] mb-3">
                  Free Account
                </h3>
                <div className="text-4xl font-extrabold text-[#111c2d] mb-6">
                  ₹0 <span className="text-sm font-normal text-slate-500">/ semester</span>
                </div>
                <p className="text-sm text-slate-600 mb-8 leading-relaxed">
                  Essential access for casual event attendees, hackathon observers, and curious first-years.
                </p>

                <ul className="space-y-3.5 mb-8 text-sm">
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>Browse live campus events schedule</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>Standard event RSVPs &amp; mobile pass</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>Join up to 2 student clubs &amp; committees</span>
                  </li>
                  <li className="flex items-center gap-3 text-slate-400 line-through">
                    <span className="w-4 h-4 text-slate-400 text-center font-bold">✕</span>
                    <span>VIP gala seating &amp; Seat Rescue priority</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/register"
                className="w-full py-3.5 rounded-xl bg-slate-100 border border-slate-200 text-[#111c2d] text-sm font-bold hover:bg-slate-200 hover:border-slate-300 text-center transition-all block shadow-2xs"
              >
                Join Now
              </Link>
            </div>

            {/* Premium Skyline Member Tier (In INR ₹499) */}
            <div className="bg-white border-2 border-[#0073E6] p-8 rounded-3xl flex flex-col justify-between relative shadow-xl hover:shadow-2xl transition-all">
              <div className="absolute -top-3.5 right-8 bg-[#0073E6] text-white px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-sm">
                Most Popular
              </div>

              <div>
                <span className="text-[#0073E6] text-xs font-bold uppercase tracking-wider block mb-2">
                  All Access
                </span>
                <h3 className="text-2xl font-bold text-[#111c2d] mb-3">
                  Skyline Member
                </h3>
                <div className="text-4xl font-extrabold text-[#111c2d] mb-6">
                  ₹499 <span className="text-sm font-normal text-slate-500">/ semester</span>
                </div>
                <p className="text-sm text-slate-600 mb-8 leading-relaxed">
                  The complete campus toolkit for ambitious student leaders, organizers, and active event-goers.
                </p>

                <ul className="space-y-3.5 mb-8 text-sm">
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>Unlimited event RSVPs &amp; priority VIP seating</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>Seat Rescue automated waitlist priority</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>Join unlimited student clubs &amp; societies</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>20% discount on official merchandise store</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#111c2d]">
                    <Check className="w-4 h-4 text-[#0073E6] flex-shrink-0" />
                    <span>Verified leadership credentials in Club Memory</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/register"
                className="w-full py-3.5 rounded-xl bg-[#0073E6] text-white text-sm font-bold shadow-md hover:bg-[#005bb5] text-center transition-all transform active:scale-98 block shadow-blue-500/25"
              >
                Join Now
              </Link>
            </div>
          </div>
        </section>

        {/* 6. How It Works */}
        <section
          className="py-20 px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200"
          id="how-it-works"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0073E6] block mb-2">
              Three-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111c2d] mb-4">
              How Skyline Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Get set up and plugged into campus life in under two minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Step 1 */}
            <div className="bg-white border border-slate-200 p-8 rounded-2xl relative shadow-sm hover:shadow-md transition-shadow">
              <span className="text-5xl font-extrabold text-[#0073E6]/15 absolute top-5 right-6">
                01
              </span>
              <h3 className="text-xl font-bold text-[#111c2d] mb-3 mt-4">
                Create Account
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sign up using your student email to verify your campus standing and unlock custom club recommendations.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-slate-200 p-8 rounded-2xl relative shadow-sm hover:shadow-md transition-shadow">
              <span className="text-5xl font-extrabold text-[#0073E6]/15 absolute top-5 right-6">
                02
              </span>
              <h3 className="text-xl font-bold text-[#111c2d] mb-3 mt-4">
                Explore &amp; Join
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Browse upcoming music nights, design masterclasses, and cultural fests. Filter by your passions and join instantly.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-slate-200 p-8 rounded-2xl relative shadow-sm hover:shadow-md transition-shadow">
              <span className="text-5xl font-extrabold text-[#0073E6]/15 absolute top-5 right-6">
                03
              </span>
              <h3 className="text-xl font-bold text-[#111c2d] mb-3 mt-4">
                Show Up &amp; Get Involved
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Scan your digital QR pass at doors, collect member perks, build leadership portfolios, and make campus unforgettable.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Community & Social Proof */}
        <section className="py-20 px-6 md:px-10 max-w-7xl mx-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-14 relative overflow-hidden shadow-sm">
            <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-blue-100/50 rounded-full blur-[100px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#0073E6] block mb-2">
                  Campus Community
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111c2d] mb-6">
                  Built by students, for students.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mb-8 leading-relaxed">
                  Over 385 active registered students and 45 campus organizations coordinate committees, publish stories, and manage transparent finances on Skyline.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                  <div>
                    <div className="text-3xl font-extrabold text-[#0073E6] mb-1">385+</div>
                    <div className="text-xs text-slate-500">Active Members</div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-sky-600 mb-1">45+</div>
                    <div className="text-xs text-slate-500">Student Clubs</div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-indigo-600 mb-1">120+</div>
                    <div className="text-xs text-slate-500">Events Hosted</div>
                  </div>
                </div>
              </div>

              <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden border border-slate-200 shadow-xs">
                <img
                  src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80"
                  alt="University students community"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-white/95 backdrop-blur-md p-3 rounded-xl border border-slate-200 text-xs flex items-center justify-between shadow-xs">
                    <span className="font-bold text-[#111c2d]">Annual Student Association</span>
                    <span className="text-[#0073E6] font-semibold">AY 2026-2027</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Frequently Asked Questions (Accordion) */}
        <section className="py-20 px-6 md:px-10 max-w-4xl mx-auto" id="faq">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0073E6] block mb-2">
              Support &amp; Answers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111c2d] mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Everything you need to know about joining and making the most of Skyline.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:border-slate-300 transition-colors"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex justify-between items-center p-6 text-left focus:outline-none hover:text-[#0073E6] transition-colors"
                  >
                    <span className="text-base font-bold text-[#111c2d] pr-4">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 transition-transform duration-300 flex-shrink-0 ${
                        isOpen ? "rotate-180 text-[#0073E6]" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4 animate-in fade-in duration-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. Final High-Conversion Call to Action */}
        <section className="py-20 px-6 md:px-10 max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-blue-50/70 via-white to-sky-50/70 border border-slate-200 rounded-3xl p-10 md:p-20 text-center relative overflow-hidden shadow-md">
            <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
              <div className="w-[620px] h-[620px] bg-blue-200 rounded-full blur-[140px]" />
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#111c2d] max-w-3xl mx-auto mb-6 leading-tight">
              Your campus story is still{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0073E6] via-[#2563EB] to-[#4F46E5]">
                being written.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto mb-10 leading-relaxed">
              Join hundreds of students who are making the most of every semester. Secure your pass in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="w-full sm:w-auto bg-[#0073E6] text-white px-9 py-4 rounded-xl text-sm font-bold shadow-md hover:bg-[#005bb5] transition-all transform active:scale-98 flex items-center justify-center gap-2 shadow-blue-500/25"
              >
                <span>Join Skyline Today</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <footer className="bg-white w-full border-t border-slate-200">
        <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 md:px-10 py-10 max-w-7xl mx-auto gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-bold text-base text-[#111c2d]">
            <div className="w-6 h-6 rounded-lg bg-[#0073E6] flex items-center justify-center text-white shadow-xs">
              <Zap className="w-3.5 h-3.5 fill-current" />
            </div>
            <span>Skyline Student Organization System</span>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            <a href="#events" className="hover:text-[#0073E6] transition-colors">
              Events
            </a>
            <a href="#benefits" className="hover:text-[#0073E6] transition-colors">
              Benefits
            </a>
            <a href="#pricing" className="hover:text-[#0073E6] transition-colors">
              Pricing
            </a>
            <a href="#how-it-works" className="hover:text-[#0073E6] transition-colors">
              How It Works
            </a>
            <a href="#faq" className="hover:text-[#0073E6] transition-colors">
              FAQs
            </a>
            <Link href="/privacy" className="hover:text-[#0073E6] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#0073E6] transition-colors">
              Terms of Service
            </Link>
          </div>

          <div className="text-center md:text-right">
            © 2026 Skyline Student Association. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Seat Rescue Waitlist Modal for Sold-out Events */}
      <SeatRescueModal
        isOpen={seatRescueModalOpen}
        onClose={() => setSeatRescueModalOpen(false)}
        event={soldOutGala}
      />
    </div>
  );
}
