import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { EventCard, type EventItem } from '../components/events/EventCard';
import { MerchCard, type MerchItem } from '../components/merchandise/MerchCard';
import { useUIStore } from '../stores/uiStore';
import { useAuthStore } from '../stores/authStore';
import {
  Compass,
  Search,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Award,
  Users,
  Calendar,
  Flame,
  ArrowRight,
  RotateCw,
  ShoppingBag,
  Bell
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { openAuthModal, setStudentVerificationOpen, setMembershipPlanModalOpen } = useUIStore();
  const { isAuthenticated, user } = useAuthStore();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [merchItems, setMerchItems] = useState<MerchItem[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    Promise.all([
      api.get('/events').catch(() => ({ data: { data: [] } })),
      api.get('/merchandise/products').catch(() => ({ data: { data: [] } })),
      api.get('/content/announcements').catch(() => ({ data: { data: [] } })),
    ])
      .then(([eRes, mRes, aRes]) => {
        setEvents(eRes.data.data || []);
        setMerchItems(mRes.data.data || []);
        setAnnouncements(aRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  // Filtered events
  const filteredEvents = events.filter((ev) => {
    const venueText = ev.venue || ev.location || '';
    const matchesSearch =
      (ev.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      venueText.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'ALL' ||
      (ev.category || '').toUpperCase() === selectedCategory ||
      (selectedCategory === 'MEMBERS_ONLY' && (ev.isMembersOnly || ev.accessType === 'MEMBERS_ONLY'));

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-16 pb-20">
      {/* ================= HERO SECTION (Inspired by Stitch Screen 1) ================= */}
      <section className="relative overflow-hidden bg-white border-b border-campus-border pt-12 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left 7 Cols */}
            <div className="lg:col-span-7 space-y-6">
              {/* Category Pill / Live Urgent Banner */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-campus-blue border border-blue-200">
                <span className="w-2 h-2 rounded-full bg-campus-blue animate-pulse" />
                <span>Annual Campus Tech Gala 2026 Registration Live</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-campus-slate tracking-tight font-sans leading-[1.15]">
                Elevate Your Campus Ambition with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-campus-blue via-blue-600 to-campus-cyan">
                  Skyline Student Council
                </span>
              </h1>

              <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                The apex student activities network across 45+ universities. Experience flagship conferences,
                gain verified collegiate credentials, join event operations crews, and access exclusive member privileges.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {!isAuthenticated ? (
                  <>
                    <button
                      onClick={() => openAuthModal('signup', 'MEMBER')}
                      className="py-3 px-6 rounded-full bg-campus-blue hover:bg-campus-blue-hover text-white font-bold text-xs shadow-lg shadow-campus-blue/25 transition-all flex items-center gap-2 group"
                    >
                      <Sparkles className="w-4 h-4" />
                      Apply for Student Membership
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      onClick={() => openAuthModal('signup', 'VOLUNTEER')}
                      className="py-3 px-6 rounded-full bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs border border-slate-300 transition-colors"
                    >
                      Join Event Volunteer Crew
                    </button>
                  </>
                ) : !user?.isStudentVerified ? (
                  <button
                    onClick={() => setStudentVerificationOpen(true)}
                    className="py-3 px-6 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2"
                  >
                    <Award className="w-4 h-4" />
                    Verify Student ID for 20% Pass Discounts
                  </button>
                ) : (
                  <button
                    onClick={() => setMembershipPlanModalOpen(true)}
                    className="py-3 px-6 rounded-full bg-campus-blue hover:bg-campus-blue-hover text-white font-bold text-xs shadow-lg transition-all flex items-center gap-2"
                  >
                    <Award className="w-4 h-4" />
                    View Membership Subscription Tiers
                  </button>
                )}
              </div>

              {/* Verified Trust Badges Bar */}
              <div className="pt-4 flex items-center gap-6 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Instant QR Passes
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-campus-blue" />
                  Seat Rescue Auto-Hold
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  Audited Treasury
                </span>
              </div>
            </div>

            {/* Right 5 Cols: Key Metrics & Feature Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-slate-900 text-white p-7 shadow-2xl border border-slate-800 space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      Council Vitality
                    </span>
                    <h3 className="text-base font-bold text-white">Live Platform Metrics</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Active Term 2026
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-[11px] text-slate-400">Total Attendees</span>
                    <div className="text-2xl font-bold font-mono text-white mt-0.5">1,400+</div>
                    <span className="text-[10px] text-emerald-400">98.4% Verified CSAT</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-[11px] text-slate-400">Innovation Grant</span>
                    <div className="text-2xl font-bold font-mono text-cyan-400 mt-0.5">₹5.0L</div>
                    <span className="text-[10px] text-slate-400">Prize & Treasury Pool</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-[11px] text-slate-400">Keynote Speakers</span>
                    <div className="text-2xl font-bold font-mono text-white mt-0.5">18 Fellows</div>
                    <span className="text-[10px] text-slate-400">Global Tech Tracks</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-[11px] text-slate-400">Seat Rescue</span>
                    <div className="text-2xl font-bold font-mono text-amber-400 mt-0.5">15 Min</div>
                    <span className="text-[10px] text-slate-400">Auto Waitlist Reallocation</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 flex items-center justify-between">
                  <span>Audited by Council Treasury</span>
                  <span className="font-mono text-cyan-400 text-[11px]">SHA-256 Verified Ledger</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LIVE ANNOUNCEMENTS TICKER ================= */}
      {announcements.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                Official Notice
              </span>
              <p className="text-xs font-semibold text-slate-900 truncate">
                {announcements[0]?.title}: {announcements[0]?.content}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================= EVENTS DISCOVERY SECTION ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-campus-blue mb-1">
              <Compass className="w-4 h-4" />
              Discover Opportunities
            </div>
            <h2 className="text-2xl font-bold text-campus-slate">Upcoming Events & Flagship Conferences</h2>
            <p className="text-xs text-slate-500 mt-1">
              Filter by track, reserve seats with Seat Rescue waitlist protection, or apply for crew volunteering.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or venue..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'ALL', label: 'All Opportunities' },
            { id: 'CONFERENCE', label: 'Conferences' },
            { id: 'WORKSHOP', label: 'Workshops & Labs' },
            { id: 'HACKATHON', label: 'Hackathons' },
            { id: 'MEMBERS_ONLY', label: 'Members Only' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`py-1.5 px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                selectedCategory === cat.id
                  ? 'bg-campus-blue text-white border-campus-blue shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <RotateCw className="w-8 h-8 text-campus-blue animate-spin" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-campus-border">
            <Compass className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No events matched</h3>
            <p className="text-xs text-slate-400 mt-1">Try clearing your search query or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ================= OFFICIAL MERCHANDISE SECTION ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-8 border-t border-campus-border">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">
              <ShoppingBag className="w-4 h-4" />
              Official Campus Store
            </div>
            <h2 className="text-2xl font-bold text-campus-slate">Collegiate Merchandise & Gear</h2>
            <p className="text-xs text-slate-500 mt-1">
              Premium hoodies, varsity kits, and access badges. Pick up at official campus counters.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {merchItems.map((item) => (
            <MerchCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
};
