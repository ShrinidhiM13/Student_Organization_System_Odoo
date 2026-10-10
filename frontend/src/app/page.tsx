"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { SeatRescueModal } from "@/components/special-features/SeatRescueModal";
import { MOCK_EVENTS } from "@/lib/mocks/events.mock";
import {
  Zap,
  Sparkles,
  ArrowRight,
  Calendar,
  MapPin,
  Users,
  Check,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Ticket,
  Code,
  Music,
  Compass,
  BellRing,
  Globe,
  Award,
  Layers,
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
    <div className="min-h-screen bg-[#131313] text-[#F5F5EF] font-sans antialiased selection:bg-[#D8F36A] selection:text-[#131313]">
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-50 w-full bg-[#131313]/90 backdrop-blur-md border-b border-[#2a2a2a]">
        <div className="flex justify-between items-center w-full px-6 md:px-10 max-w-7xl mx-auto h-20">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#D8F36A] flex items-center justify-center text-[#131313] shadow-md transition-transform group-hover:scale-105">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-[#F5F5EF]">
                Skyline<span className="text-[#D8F36A]">.</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#201f1f] text-[#D8F36A] border border-[#2a2a2a]">
                Student Hub
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#9ca3af]">
            <a href="#events" className="hover:text-[#F5F5EF] transition-colors">
              Events
            </a>
            <a href="#benefits" className="hover:text-[#F5F5EF] transition-colors">
              Benefits
            </a>
            <a href="#pricing" className="hover:text-[#F5F5EF] transition-colors">
              Pricing
            </a>
            <a href="#how-it-works" className="hover:text-[#F5F5EF] transition-colors">
              How It Works
            </a>
            <a href="#faq" className="hover:text-[#F5F5EF] transition-colors">
              FAQs
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                href="/app"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#201f1f] border border-[#2a2a2a] text-xs font-bold text-[#F5F5EF] hover:border-[#D8F36A]/50 transition-all"
              >
                <span>Console: {currentRole}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D8F36A]" />
              </Link>
            ) : (
              <Link
                href="/app"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#9ca3af] hover:text-[#F5F5EF] hover:bg-[#201f1f] transition-all"
              >
                <span>Member Console</span>
              </Link>
            )}

            <Link
              href="/register"
              className="bg-[#D8F36A] text-[#131313] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:bg-[#cbf046] transition-all transform active:scale-95 flex items-center gap-1.5"
            >
              <span>Join Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full overflow-hidden">
        {/* 2. Hero Section */}
        <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 px-6 md:px-10 max-w-7xl mx-auto flex flex-col items-center text-center">
          {/* Ambient Radial Mesh Lighting */}
          <div className="absolute inset-0 -z-10 flex items-center justify-center opacity-30 pointer-events-none">
            <div className="w-[520px] h-[520px] bg-[#D8F36A]/20 rounded-full blur-[130px]" />
            <div className="w-[420px] h-[420px] bg-[#7DCBFF]/15 rounded-full blur-[110px]" />
          </div>

          {/* Badge Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1c1b1b] border border-[#2a2a2a] mb-6 text-xs font-medium text-[#9ca3af] shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#D8F36A]" />
            <span>The premier student organization operating system</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#F5F5EF] max-w-4xl mb-6 leading-[1.1]">
            Your campus life{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D8F36A] via-[#7DCBFF] to-[#FF786B]">
              deserves more.
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg text-[#9ca3af] max-w-2xl mb-10 leading-relaxed">
            Discover college music nights, hackathons, cultural festivals, and a verified community of builders, creators, and campus leaders at Skyline.
          </p>

          {/* Hero Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center mb-16">
            <Link
              href="/register"
              className="w-full sm:w-auto bg-[#D8F36A] text-[#131313] px-8 py-4 rounded-xl text-sm font-bold shadow-lg hover:bg-[#cbf046] transition-all transform active:scale-98 flex items-center justify-center gap-2"
            >
              <span>Join Skyline Today</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="#events"
              className="w-full sm:w-auto bg-[#201f1f] text-[#F5F5EF] border border-[#2a2a2a] px-8 py-4 rounded-xl text-sm font-semibold hover:bg-[#2a2a2a] hover:border-[#D8F36A]/40 transition-all flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4 text-[#7DCBFF]" />
              <span>Explore Events</span>
            </a>
          </div>

          {/* Authentic College Event Imagery Collage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-6xl">
            {/* Card 1: Community */}
            <div className="relative h-72 rounded-2xl overflow-hidden group border border-[#2a2a2a] bg-[#18181b] shadow-md">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-[#131313]/40 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D8F36A] block mb-1">
                  Community
                </span>
                <h3 className="text-lg font-bold text-[#F5F5EF]">
                  Collaborative Spaces &amp; Lounges
                </h3>
                <p className="text-xs text-[#9ca3af] mt-1 line-clamp-1">
                  Connect across student chapters and study guilds.
                </p>
              </div>
            </div>

            {/* Card 2: Cultural / Nightlife */}
            <div className="relative h-72 md:-mt-6 rounded-2xl overflow-hidden group border border-[#D8F36A]/40 bg-[#18181b] shadow-2xl z-10">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-[#131313]/40 to-transparent" />
              <div className="absolute top-4 right-4 bg-[#131313]/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold text-[#D8F36A] border border-[#D8F36A]/30">
                Live Campus Music
              </div>
              <div className="absolute bottom-5 left-5 right-5 text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7DCBFF] block mb-1">
                  Nightlife &amp; Culture
                </span>
                <h3 className="text-lg font-bold text-[#F5F5EF]">
                  Annual Spring Gala 2026
                </h3>
                <p className="text-xs text-[#9ca3af] mt-1 line-clamp-1">
                  Live jazz, ballroom dining, and Seat Rescue waitlist.
                </p>
              </div>
            </div>

            {/* Card 3: Hackathons & Labs */}
            <div className="relative h-72 rounded-2xl overflow-hidden group border border-[#2a2a2a] bg-[#18181b] shadow-md">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-[#131313]/40 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF786B] block mb-1">
                  Innovation
                </span>
                <h3 className="text-lg font-bold text-[#F5F5EF]">
                  Hackathons &amp; Product Labs
                </h3>
                <p className="text-xs text-[#9ca3af] mt-1 line-clamp-1">
                  36 hours of software builds with ₹50,000 cash prizes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Student Membership Benefits / Value Proposition */}
        <section className="py-20 px-6 md:px-10 max-w-7xl mx-auto" id="benefits">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D8F36A] block mb-2">
              Value Proposition
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5EF] mb-4">
              Everything you need to own your college journey
            </h2>
            <p className="text-sm sm:text-base text-[#9ca3af]">
              Engineered from the ground up to eliminate administrative chaos and maximize memorable experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Benefit 1 */}
            <div className="bg-[#18181b] border border-[#2a2a2a] p-8 rounded-2xl relative group hover:border-[#D8F36A]/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#D8F36A]/10 flex items-center justify-center text-[#D8F36A] mb-6 group-hover:bg-[#D8F36A] group-hover:text-[#131313] transition-colors">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F5F5EF] mb-3">
                Discover What's Happening
              </h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Never miss out on student showcases, guest speaker series, or weekend mixers with real-time campus feeds tailored to your engineering and design interests.
              </p>
            </div>

            {/* Benefit 2 */}
            <div className="bg-[#18181b] border border-[#2a2a2a] p-8 rounded-2xl relative group hover:border-[#7DCBFF]/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#7DCBFF]/10 flex items-center justify-center text-[#7DCBFF] mb-6 group-hover:bg-[#7DCBFF] group-hover:text-[#131313] transition-colors">
                <Ticket className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F5F5EF] mb-3">
                Get More Out of Every Event
              </h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Unlock VIP priority seating, 20% discounts on ticket drops, exclusive merchandise access, and automated Seat Rescue waitlist allocation whenever attendees cancel.
              </p>
            </div>

            {/* Benefit 3 */}
            <div className="bg-[#18181b] border border-[#2a2a2a] p-8 rounded-2xl relative group hover:border-[#FF786B]/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#FF786B]/10 flex items-center justify-center text-[#FF786B] mb-6 group-hover:bg-[#FF786B] group-hover:text-[#131313] transition-colors">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F5F5EF] mb-3">
                Lead &amp; Build Your Portfolio
              </h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Earn verified leadership credentials recorded permanently in Club Memory. Direct messaging with club leads ensures seamless project handovers and executive continuity.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Upcoming Events (Unstop-Inspired) */}
        <section
          className="py-20 px-6 md:px-10 max-w-7xl mx-auto bg-[#1c1b1b]/50 rounded-3xl border border-[#2a2a2a] my-8"
          id="events"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#D8F36A] block mb-2">
                Campus Schedule
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5EF]">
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
                      ? "bg-[#D8F36A] text-[#131313] shadow-md"
                      : "bg-[#201f1f] text-[#9ca3af] hover:text-[#F5F5EF] border border-[#2a2a2a]"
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
                  className="bg-[#18181b] border border-[#2a2a2a] rounded-2xl overflow-hidden flex flex-col group hover:border-[#D8F36A]/50 transition-all shadow-md"
                >
                  {/* Card Image */}
                  <div className="relative h-48 overflow-hidden bg-[#201f1f]">
                    <img
                      src={evt.coverImage}
                      alt={evt.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#18181b] via-transparent to-transparent opacity-80" />

                    {/* Tag pill */}
                    <span className="absolute top-3 left-3 bg-[#131313]/90 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-bold text-[#D8F36A] border border-[#2a2a2a]">
                      {evt.category}
                    </span>

                    {/* Pricing Badge in INR */}
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-extrabold ${
                        isSoldOut
                          ? "bg-[#FF786B]/20 text-[#FF786B] border border-[#FF786B]/40"
                          : "bg-[#D8F36A] text-[#131313]"
                      }`}
                    >
                      {isSoldOut ? "Sold Out" : evt.ticketTiers?.[0]?.price ? `₹${evt.ticketTiers[0].price * 10}` : "Free RSVP"}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex flex-col flex-grow">
                    <div className="flex items-center gap-1.5 text-xs text-[#9ca3af] mb-2">
                      <Calendar className="w-3.5 h-3.5 text-[#7DCBFF]" />
                      <span>{new Date(evt.startDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", weekday: "short" })}</span>
                    </div>

                    <h3 className="text-base font-bold text-[#F5F5EF] mb-2 group-hover:text-[#D8F36A] transition-colors line-clamp-1">
                      {evt.title}
                    </h3>

                    <p className="text-xs text-[#9ca3af] leading-relaxed mb-4 flex-grow line-clamp-2">
                      {evt.description}
                    </p>

                    <div className="pt-3 border-t border-[#2a2a2a] flex items-center justify-between text-xs">
                      <span className="text-[#9ca3af] flex items-center gap-1 truncate max-w-[140px]">
                        <MapPin className="w-3.5 h-3.5 text-[#FF786B] flex-shrink-0" />
                        <span className="truncate">{evt.venue.split(",")[0]}</span>
                      </span>

                      {isSoldOut ? (
                        <button
                          onClick={() => {
                            setSelectedEventId(evt.id);
                            setSeatRescueModalOpen(true);
                          }}
                          className="text-[#D8F36A] font-bold hover:underline flex items-center gap-0.5"
                        >
                          <span>Seat Rescue</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <Link
                          href={`/events/${evt.id}`}
                          className="text-[#7DCBFF] font-bold hover:underline flex items-center gap-0.5"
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
            <span className="text-xs font-bold uppercase tracking-widest text-[#D8F36A] block mb-2">
              Membership Tiers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5EF] mb-4">
              Choose Your Campus Tier
            </h2>
            <p className="text-sm sm:text-base text-[#9ca3af]">
              Start exploring for free or unlock the full Skyline experience with all-access membership privileges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Starter Tier */}
            <div className="bg-[#18181b] border border-[#2a2a2a] p-8 rounded-3xl flex flex-col justify-between hover:border-[#2a2a2a]/80 transition-all shadow-md">
              <div>
                <span className="text-[#9ca3af] text-xs font-bold uppercase tracking-wider block mb-2">
                  Campus Explorer
                </span>
                <h3 className="text-2xl font-bold text-[#F5F5EF] mb-3">
                  Free Account
                </h3>
                <div className="text-4xl font-extrabold text-[#F5F5EF] mb-6">
                  ₹0 <span className="text-sm font-normal text-[#9ca3af]">/ semester</span>
                </div>
                <p className="text-sm text-[#9ca3af] mb-8 leading-relaxed">
                  Essential access for casual event attendees, hackathon observers, and curious first-years.
                </p>

                <ul className="space-y-3.5 mb-8 text-sm">
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>Browse live campus events schedule</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>Standard event RSVPs &amp; mobile pass</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>Join up to 2 student clubs &amp; committees</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#9ca3af]/60 line-through">
                    <span className="w-4 h-4 text-[#9ca3af]/40 text-center font-bold">✕</span>
                    <span>VIP gala seating &amp; Seat Rescue priority</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/register"
                className="w-full py-3.5 rounded-xl bg-[#201f1f] border border-[#2a2a2a] text-[#F5F5EF] text-sm font-bold hover:bg-[#2a2a2a] hover:border-[#D8F36A]/40 text-center transition-all block"
              >
                Join Now
              </Link>
            </div>

            {/* Premium Skyline Member Tier (In INR ₹499) */}
            <div className="bg-[#18181b] border-2 border-[#D8F36A] p-8 rounded-3xl flex flex-col justify-between relative shadow-2xl">
              <div className="absolute -top-3.5 right-8 bg-[#D8F36A] text-[#131313] px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                Most Popular
              </div>

              <div>
                <span className="text-[#D8F36A] text-xs font-bold uppercase tracking-wider block mb-2">
                  All Access
                </span>
                <h3 className="text-2xl font-bold text-[#F5F5EF] mb-3">
                  Skyline Member
                </h3>
                <div className="text-4xl font-extrabold text-[#F5F5EF] mb-6">
                  ₹499 <span className="text-sm font-normal text-[#9ca3af]">/ semester</span>
                </div>
                <p className="text-sm text-[#9ca3af] mb-8 leading-relaxed">
                  The complete campus toolkit for ambitious student leaders, organizers, and active event-goers.
                </p>

                <ul className="space-y-3.5 mb-8 text-sm">
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>Unlimited event RSVPs &amp; priority VIP seating</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>Seat Rescue automated waitlist priority</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>Join unlimited student clubs &amp; societies</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>20% discount on official merchandise store</span>
                  </li>
                  <li className="flex items-center gap-3 text-[#F5F5EF]">
                    <Check className="w-4 h-4 text-[#D8F36A] flex-shrink-0" />
                    <span>Verified leadership credentials in Club Memory</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/register"
                className="w-full py-3.5 rounded-xl bg-[#D8F36A] text-[#131313] text-sm font-bold shadow-lg hover:bg-[#cbf046] text-center transition-all transform active:scale-98 block"
              >
                Join Now
              </Link>
            </div>
          </div>
        </section>

        {/* 6. How It Works */}
        <section
          className="py-20 px-6 md:px-10 max-w-7xl mx-auto border-t border-[#2a2a2a]"
          id="how-it-works"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D8F36A] block mb-2">
              Three-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5EF] mb-4">
              How Skyline Works
            </h2>
            <p className="text-sm sm:text-base text-[#9ca3af]">
              Get set up and plugged into campus life in under two minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Step 1 */}
            <div className="bg-[#18181b] border border-[#2a2a2a] p-8 rounded-2xl relative">
              <span className="text-5xl font-extrabold text-[#D8F36A]/15 absolute top-5 right-6">
                01
              </span>
              <h3 className="text-xl font-bold text-[#F5F5EF] mb-3 mt-4">
                Create Account
              </h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Sign up using your student email to verify your campus standing and unlock custom club recommendations.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#18181b] border border-[#2a2a2a] p-8 rounded-2xl relative">
              <span className="text-5xl font-extrabold text-[#D8F36A]/15 absolute top-5 right-6">
                02
              </span>
              <h3 className="text-xl font-bold text-[#F5F5EF] mb-3 mt-4">
                Explore &amp; Join
              </h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Browse upcoming music nights, design masterclasses, and cultural fests. Filter by your passions and join instantly.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#18181b] border border-[#2a2a2a] p-8 rounded-2xl relative">
              <span className="text-5xl font-extrabold text-[#D8F36A]/15 absolute top-5 right-6">
                03
              </span>
              <h3 className="text-xl font-bold text-[#F5F5EF] mb-3 mt-4">
                Show Up &amp; Get Involved
              </h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Scan your digital QR pass at doors, collect member perks, build leadership portfolios, and make campus unforgettable.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Community & Social Proof */}
        <section className="py-20 px-6 md:px-10 max-w-7xl mx-auto">
          <div className="bg-[#18181b] border border-[#2a2a2a] rounded-3xl p-8 md:p-14 relative overflow-hidden">
            <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-[#D8F36A]/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#D8F36A] block mb-2">
                  Campus Community
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5EF] mb-6">
                  Built by students, for students.
                </h2>
                <p className="text-sm sm:text-base text-[#9ca3af] mb-8 leading-relaxed">
                  Over 385 active registered students and 45 campus organizations coordinate committees, publish stories, and manage transparent finances on Skyline.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                  <div>
                    <div className="text-3xl font-extrabold text-[#D8F36A] mb-1">385+</div>
                    <div className="text-xs text-[#9ca3af]">Active Members</div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-[#7DCBFF] mb-1">45+</div>
                    <div className="text-xs text-[#9ca3af]">Student Clubs</div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-[#FF786B] mb-1">120+</div>
                    <div className="text-xs text-[#9ca3af]">Events Hosted</div>
                  </div>
                </div>
              </div>

              <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden border border-[#2a2a2a]">
                <img
                  src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80"
                  alt="University students community"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-[#131313]/90 backdrop-blur-md p-3 rounded-xl border border-[#2a2a2a] text-xs flex items-center justify-between">
                    <span className="font-bold text-[#F5F5EF]">Annual Student Association</span>
                    <span className="text-[#D8F36A] font-semibold">AY 2026-2027</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Frequently Asked Questions (Accordion) */}
        <section className="py-20 px-6 md:px-10 max-w-4xl mx-auto" id="faq">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D8F36A] block mb-2">
              Support &amp; Answers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5EF] mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-[#9ca3af]">
              Everything you need to know about joining and making the most of Skyline.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-[#18181b] border border-[#2a2a2a] rounded-2xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex justify-between items-center p-6 text-left focus:outline-none hover:text-[#D8F36A] transition-colors"
                  >
                    <span className="text-base font-bold text-[#F5F5EF] pr-4">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#9ca3af] transition-transform duration-300 flex-shrink-0 ${
                        isOpen ? "rotate-180 text-[#D8F36A]" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 text-sm text-[#9ca3af] leading-relaxed border-t border-[#2a2a2a]/40 pt-4 animate-in fade-in duration-200">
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
          <div className="bg-gradient-to-br from-[#18181b] via-[#201f1f] to-[#18181b] border border-[#2a2a2a] rounded-3xl p-10 md:p-20 text-center relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
              <div className="w-[620px] h-[620px] bg-[#D8F36A] rounded-full blur-[140px]" />
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F5F5EF] max-w-3xl mx-auto mb-6 leading-tight">
              Your campus story is still{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D8F36A] to-[#7DCBFF]">
                being written.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#9ca3af] max-w-xl mx-auto mb-10 leading-relaxed">
              Join hundreds of students who are making the most of every semester. Secure your pass in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="w-full sm:w-auto bg-[#D8F36A] text-[#131313] px-9 py-4 rounded-xl text-sm font-bold shadow-xl hover:bg-[#cbf046] transition-all transform active:scale-98 flex items-center justify-center gap-2"
              >
                <span>Join Skyline Today</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <footer className="bg-[#0e0e0e] w-full border-t border-[#2a2a2a]">
        <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 md:px-10 py-10 max-w-7xl mx-auto gap-6 text-xs text-[#9ca3af]">
          <div className="flex items-center gap-2 font-bold text-base text-[#F5F5EF]">
            <div className="w-6 h-6 rounded-lg bg-[#D8F36A] flex items-center justify-center text-[#131313]">
              <Zap className="w-3.5 h-3.5 fill-current" />
            </div>
            <span>Skyline Student Organization System</span>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            <a href="#events" className="hover:text-[#F5F5EF] transition-colors">
              Events
            </a>
            <a href="#benefits" className="hover:text-[#F5F5EF] transition-colors">
              Benefits
            </a>
            <a href="#pricing" className="hover:text-[#F5F5EF] transition-colors">
              Pricing
            </a>
            <a href="#how-it-works" className="hover:text-[#F5F5EF] transition-colors">
              How It Works
            </a>
            <a href="#faq" className="hover:text-[#F5F5EF] transition-colors">
              FAQs
            </a>
            <Link href="/privacy" className="hover:text-[#F5F5EF] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#F5F5EF] transition-colors">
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
