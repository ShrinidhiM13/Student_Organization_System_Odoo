import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { EventCard, type EventItem } from '../components/events/EventCard';
import { MerchCard, type MerchItem } from '../components/merchandise/MerchCard';
import { useUIStore } from '../stores/uiStore';
import { useAuthStore } from '../stores/authStore';
import {
  Compass,
  Search,
  ShieldCheck,
  Award,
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
    <div className="space-y-16 pb-20 bg-white">
      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden bg-white border-b border-black/10 pt-12 pb-16">
        <div className="max-w-[1140px] mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left 7 Cols */}
            <div className="lg:col-span-7 space-y-6">
              {/* Category Pill / Live Urgent Banner */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-yellow-light/20 text-black border border-black/15">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span>Annual Campus Tech Gala 2026 Registration Live</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold text-black tracking-tight leading-[1.15]">
                Elevate Your Campus Ambition with{' '}
                <span className="text-black underline decoration-accent decoration-4 underline-offset-4">
                  Skyline Student Council
                </span>
              </h1>

              <p className="text-base text-[#222222] max-w-xl leading-relaxed">
                The apex student activities network across 45+ universities. Experience flagship conferences,
                gain verified collegiate credentials, join event operations crews, and access exclusive member privileges.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {!isAuthenticated ? (
                  <>
                    <button
                      onClick={() => openAuthModal('signup', 'MEMBER')}
                      className="py-3 px-6 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center gap-2 group"
                    >
                      Apply for Student Membership
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      onClick={() => openAuthModal('signup', 'VOLUNTEER')}
                      className="py-3 px-6 rounded-full bg-white hover:bg-black/5 text-black font-semibold text-xs border border-black/15 transition-colors"
                    >
                      Join Event Volunteer Crew
                    </button>
                  </>
                ) : !user?.isStudentVerified ? (
                  <button
                    onClick={() => setStudentVerificationOpen(true)}
                    className="py-3 px-6 rounded-full bg-yellow-light hover:bg-yellow-mid text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center gap-2"
                  >
                    <Award className="w-4 h-4 text-black" />
                    Verify Student ID for 20% Pass Discounts
                  </button>
                ) : (
                  <button
                    onClick={() => setMembershipPlanModalOpen(true)}
                    className="py-3 px-6 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center gap-2"
                  >
                    <Award className="w-4 h-4 text-black" />
                    View Membership Subscription Tiers
                  </button>
                )}
              </div>

              {/* Verified Trust Badges Bar */}
              <div className="pt-4 flex items-center gap-6 text-xs text-[#555555] font-medium">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-green-mid" />
                  Instant QR Passes
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-dark" />
                  Seat Rescue Auto-Hold
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-black" />
                  Audited Treasury
                </span>
              </div>
            </div>

            {/* Right 5 Cols: Key Metrics & Feature Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white text-black p-6 border border-black/10 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-black/10 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555]">
                      Council Vitality
                    </span>
                    <h3 className="text-base font-bold text-black">Live Platform Metrics</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-mid/10 text-green-mid border border-green-mid/20">
                    Active Term 2026
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-black/10">
                    <span className="text-[11px] text-[#555555]">Total Attendees</span>
                    <div className="text-2xl font-bold font-mono text-black mt-0.5">1,400+</div>
                    <span className="text-[10px] text-green-mid font-medium">98.4% Verified CSAT</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-black/10">
                    <span className="text-[11px] text-[#555555]">Innovation Grant</span>
                    <div className="text-2xl font-bold font-mono text-black mt-0.5">₹5.0L</div>
                    <span className="text-[10px] text-[#555555]">Prize & Treasury Pool</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-black/10">
                    <span className="text-[11px] text-[#555555]">Keynote Speakers</span>
                    <div className="text-2xl font-bold font-mono text-black mt-0.5">18 Fellows</div>
                    <span className="text-[10px] text-[#555555]">Global Tech Tracks</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-black/10">
                    <span className="text-[11px] text-[#555555]">Seat Rescue</span>
                    <div className="text-2xl font-bold font-mono text-black mt-0.5">15 Min</div>
                    <span className="text-[10px] text-[#555555]">Auto Waitlist Reallocation</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#fafafa] border border-black/10 text-xs text-[#222222] flex items-center justify-between">
                  <span>Audited by Council Treasury</span>
                  <span className="font-mono text-black font-semibold text-[11px]">SHA-256 Verified Ledger</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LIVE ANNOUNCEMENTS TICKER ================= */}
      {announcements.length > 0 && (
        <div className="max-w-[1140px] mx-auto px-4">
          <div className="p-3.5 rounded-xl bg-white border border-black/10 shadow-sm flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-light text-black flex items-center justify-center shrink-0 border border-black/10">
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555]">
                Official Notice
              </span>
              <p className="text-xs font-semibold text-black truncate">
                {announcements[0]?.title}: {announcements[0]?.content}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================= EVENTS DISCOVERY SECTION ================= */}
      <section className="max-w-[1140px] mx-auto px-4 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#555555] mb-1">
              <Compass className="w-4 h-4 text-black" />
              Discover Opportunities
            </div>
            <h2 className="text-2xl font-bold text-black">Upcoming Events & Flagship Conferences</h2>
            <p className="text-xs text-[#555555] mt-1">
              Filter by track, reserve seats with Seat Rescue waitlist protection, or apply for crew volunteering.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#555555] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or venue..."
              className="w-full pl-10 pr-3.5 py-2 rounded-full border border-black/15 text-xs text-black focus:outline-none focus:border-black"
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
                  ? 'bg-black text-white border-black shadow-sm'
                  : 'bg-white text-black border-black/15 hover:border-black/30'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <RotateCw className="w-8 h-8 text-black animate-spin" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-black/10">
            <Compass className="w-10 h-10 text-[#555555] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-black">No events matched</h3>
            <p className="text-xs text-[#555555] mt-1">Try clearing your search query or filters.</p>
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
      <section className="max-w-[1140px] mx-auto px-4 space-y-6 pt-10 border-t border-black/10">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#555555] mb-1">
              <ShoppingBag className="w-4 h-4 text-black" />
              Official Campus Store
            </div>
            <h2 className="text-2xl font-bold text-black">Collegiate Merchandise & Gear</h2>
            <p className="text-xs text-[#555555] mt-1">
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
