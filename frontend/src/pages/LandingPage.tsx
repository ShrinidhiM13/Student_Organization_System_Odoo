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
  Bell,
  Ticket,
  Clock,
  Sparkles,
  HeartHandshake,
  Menu,
  X,
  Users,
  CheckCircle2,
  Receipt,
  Layers,
  HelpCircle,
  MapPin,
  ExternalLink,
  ChevronDown,
  Printer
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { openAuthModal, setStudentVerificationOpen, setMembershipPlanModalOpen, setActiveTab, addToast } = useUIStore();
  const { isAuthenticated, user, activeRole } = useAuthStore();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [merchItems, setMerchItems] = useState<MerchItem[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Invoicing Modal state for Exhibition Sales
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [selectedCampaignForInvoice, setSelectedCampaignForInvoice] = useState<any | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [itemsPurchased, setItemsPurchased] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('450');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'CASH' | 'CARD'>('UPI');
  const [invoicingLoading, setInvoicingLoading] = useState(false);
  const [generatedInvoiceReceipt, setGeneratedInvoiceReceipt] = useState<any | null>(null);

  // Recent Invoices for selected campaign
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);

  const fetchLandingData = () => {
    Promise.all([
      api.get('/events').catch(() => ({ data: { data: [] } })),
      api.get('/merchandise/products').catch(() => ({ data: { data: [] } })),
      api.get('/fundraising').catch(() => ({ data: { data: [] } })),
      api.get('/content/announcements').catch(() => ({ data: { data: [] } })),
    ])
      .then(([eRes, mRes, fRes, aRes]) => {
        setEvents(eRes.data.data || []);
        setMerchItems(mRes.data.data || []);
        const camps = fRes.data.data || [];
        setCampaigns(camps);
        setAnnouncements(aRes.data.data || []);

        if (camps.length > 0) {
          fetchCampaignInvoices(camps[0].id);
        }
      })
      .finally(() => setLoading(false));
  };

  const fetchCampaignInvoices = async (campaignId: string) => {
    setLoadingInvoices(true);
    try {
      const res = await api.get(`/fundraising/${campaignId}/invoices`);
      setRecentInvoices(res.data.data || []);
    } catch {
      setRecentInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  };

  useEffect(() => {
    fetchLandingData();
  }, []);

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignForInvoice && campaigns.length === 0) return;
    const campaignId = selectedCampaignForInvoice?.id || campaigns[0]?.id;

    if (!customerName.trim() || Number(invoiceAmount) <= 0) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please provide customer name and valid purchase amount.',
      });
      return;
    }

    setInvoicingLoading(true);
    try {
      const res = await api.post(`/fundraising/${campaignId}/invoices`, {
        customerName: customerName.trim(),
        customerContact: customerContact.trim() || undefined,
        itemsPurchased: itemsPurchased.trim() || 'Handmade Craft / Exhibition Item',
        amount: Number(invoiceAmount),
        paymentMode,
      });

      const invData = res.data.data;
      setGeneratedInvoiceReceipt(invData);
      addToast({
        type: 'success',
        title: 'Customer Invoice Generated!',
        message: `Invoice #${invData.invoiceNumber} recorded. ₹${invoiceAmount} credited to council revenue.`,
      });

      // Refresh data
      fetchLandingData();
      if (campaignId) fetchCampaignInvoices(campaignId);

      // Reset form fields
      setCustomerName('');
      setCustomerContact('');
      setItemsPurchased('');
      setInvoiceAmount('450');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Invoice Generation Failed',
        message: err.response?.data?.message || 'Could not generate exhibition invoice',
      });
    } finally {
      setInvoicingLoading(false);
    }
  };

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

  const featuredCampaign = campaigns.length > 0 ? campaigns[0] : null;
  const currentSales = Number(featuredCampaign?.collectedAmount ?? featuredCampaign?.currentAmount ?? 22450);
  const targetSales = Number(featuredCampaign?.targetAmount ?? 50000);
  const salesProgressPercent = targetSales > 0 ? Math.min(100, Math.round((currentSales / targetSales) * 100)) : 45;

  const canGenerateInvoice =
    isAuthenticated &&
    (activeRole === 'PRESIDENT' ||
      activeRole === 'EVENT_HEAD' ||
      activeRole === 'VOLUNTEER' ||
      user?.role === 'PRESIDENT' ||
      user?.role === 'EVENT_HEAD');

  return (
    <div className="min-h-screen bg-white text-black flex flex-col selection:bg-accent/30 selection:text-black">
      {/* ================= 1. CENTERED TOP NAVIGATION BAR ================= */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-black/10 transition-all">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Identity */}
          <a href="#" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-accent text-black flex items-center justify-center border border-black/15 shadow-sm group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5 text-black" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-black flex items-center gap-1.5">
                SKYLINE SAC
                <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-black/5 text-[#555555] border border-black/10 font-bold">
                  BENGALURU
                </span>
              </span>
              <span className="text-[10px] text-[#555555] block leading-none font-medium">
                Student Activities Council
              </span>
            </div>
          </a>

          {/* Center: Top Nav Links (Pill Container) */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#f4f4f5] p-1 rounded-full border border-black/10 shadow-xs">
            <a
              href="#events"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-black hover:bg-white hover:shadow-xs transition-all"
            >
              Flagship Events
            </a>
            <a
              href="#merch"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-black hover:bg-white hover:shadow-xs transition-all"
            >
              Campus Merch Store
            </a>
            <a
              href="#craft-exhibitions"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-black hover:bg-white hover:shadow-xs transition-all flex items-center gap-1.5"
            >
              <span>Craft Exhibitions</span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />
            </a>
            <a
              href="#governance"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-black hover:bg-white hover:shadow-xs transition-all"
            >
              Council Governance
            </a>
            <a
              href="#faqs"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-black hover:bg-white hover:shadow-xs transition-all"
            >
              FAQs
            </a>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={() => setStudentVerificationOpen(true)}
                  className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-black bg-yellow-light/20 hover:bg-yellow-light/35 border border-black/15 px-3 py-1.5 rounded-full transition-all"
                  title="Verify Student ID for 20% discount"
                >
                  <Award className="w-3.5 h-3.5 text-black" />
                  <span>20% ID Discount</span>
                </button>
                <button
                  onClick={() => openAuthModal('login')}
                  className="text-xs font-bold text-black hover:bg-black/5 px-3.5 py-1.5 rounded-full transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuthModal('signup', 'MEMBER')}
                  className="text-xs font-bold text-black bg-accent hover:bg-accent/90 border border-black/15 px-4 py-1.5 rounded-full shadow-sm transition-all"
                >
                  Join Skyline
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="text-xs font-bold text-black bg-accent hover:bg-accent/90 border border-black/15 px-4 py-1.5 rounded-full shadow-sm transition-all flex items-center gap-1.5"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-xl text-black hover:bg-black/5 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-black/10 bg-white px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
            <nav className="flex flex-col gap-1">
              <a
                href="#events"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-black hover:bg-black/5"
              >
                Flagship Events
              </a>
              <a
                href="#merch"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-black hover:bg-black/5"
              >
                Campus Merch Store
              </a>
              <a
                href="#craft-exhibitions"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-black hover:bg-black/5"
              >
                Craft Exhibition & Customer Invoicing
              </a>
              <a
                href="#governance"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-black hover:bg-black/5"
              >
                Council Governance
              </a>
              <a
                href="#faqs"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-black hover:bg-black/5"
              >
                FAQs
              </a>
            </nav>
            {!isAuthenticated && (
              <div className="pt-2 border-t border-black/10 flex flex-col gap-2">
                <button
                  onClick={() => {
                    setMobileNavOpen(false);
                    setStudentVerificationOpen(true);
                  }}
                  className="w-full py-2 px-3 rounded-xl text-xs font-bold text-black bg-yellow-light/20 border border-black/15 text-center flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4 text-black" />
                  Verify Student ID (20% Discount)
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileNavOpen(false);
                      openAuthModal('login');
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-black bg-black/5 border border-black/10 text-center"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setMobileNavOpen(false);
                      openAuthModal('signup', 'MEMBER');
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-black bg-accent border border-black/15 text-center"
                  >
                    Join Skyline
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* ================= 2. HERO SECTION WITH ABSTRACT THEME BACKDROP ================= */}
      <section className="relative overflow-hidden border-b border-black/10 pt-10 pb-16 lg:py-20">
        {/* Abstract theme background gradient & subtle geometric circles */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 50% -20%, rgba(108,162,252,0.18), rgba(255,198,10,0.08) 50%, rgba(255,255,255,0) 100%)',
          }}
        />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
        <div className="absolute top-48 -left-20 w-80 h-80 rounded-full bg-yellow-light/10 blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 Columns: Editorial Headline and Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white text-black border border-black/15 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span>Autonomous Campus Portal • Bengaluru Campus</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-black tracking-tight leading-[1.12]">
                Elevating Campus Culture, Landmark Festivals & Student Enterprises.
              </h1>

              <p className="text-sm sm:text-base text-[#444444] max-w-xl leading-relaxed">
                The unified digital operating system for Skyline Activities Council. Discover flagship cultural fests &
                hackathons, order official handloom apparel, visit student craft exhibitions with verified customer
                invoicing, and inspect real-time audited treasury allocations.
              </p>

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#events"
                  className="py-3 px-6 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center gap-2 group"
                >
                  Explore Flagship Events
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href="#merch"
                  className="py-3 px-5 rounded-full bg-white hover:bg-black/5 text-black font-bold text-xs border border-black/15 transition-colors flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-black" />
                  Campus Merch Desk
                </a>

                {!isAuthenticated ? (
                  <button
                    onClick={() => openAuthModal('signup', 'VOLUNTEER')}
                    className="py-3 px-5 rounded-full bg-yellow-light/20 hover:bg-yellow-light/35 text-black font-bold text-xs border border-black/15 transition-colors flex items-center gap-2"
                  >
                    <Users className="w-4 h-4 text-black" />
                    Join Volunteer Crew
                  </button>
                ) : (
                  <a
                    href="#craft-exhibitions"
                    className="py-3 px-5 rounded-full bg-green-mid/10 hover:bg-green-mid/20 text-black font-bold text-xs border border-green-mid/30 transition-colors flex items-center gap-2"
                  >
                    <Receipt className="w-4 h-4 text-green-mid" />
                    Craft Exhibition Desk
                  </a>
                )}
              </div>

              {/* Collegiate Guarantee Bar */}
              <div className="pt-3 flex flex-wrap items-center gap-6 text-xs text-[#555555] font-medium border-t border-black/10">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-green-mid" />
                  Verified QR Check-in
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-accent" />
                  15-Min Seat Rescue Hold
                </span>
                <span className="flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-black" />
                  Live Invoiced Revenue Ledger
                </span>
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-yellow-mid" />
                  20% Student Pass Discount
                </span>
              </div>
            </div>

            {/* Right 5 Columns: ABSTRACT ARTWORK MATCHING THEME (Replacing the old Council Overview card) */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-black/10 shadow-card bg-white group">
                {/* Abstract image visual */}
                <div className="relative h-96 w-full overflow-hidden bg-gradient-to-br from-blue-50 via-white to-amber-50">
                  <img
                    src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"
                    alt="Skyline Collegiate Theme Abstract Flow"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  {/* Subtle glass gradient vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                  {/* Top Floating Badge */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-black border border-black/15 shadow-sm flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-accent" />
                      Skyline Activities Council
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-black/70 backdrop-blur-md text-white border border-white/20">
                      EST. 2026
                    </span>
                  </div>

                  {/* Bottom Content Card Inside Image */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-black/15 shadow-lg space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-mid animate-pulse" />
                        <span className="text-[11px] font-bold text-black uppercase tracking-wider">
                          Autonomous Governance
                        </span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-[#555555]">Dual-Authorized</span>
                    </div>

                    <p className="text-xs text-[#222222] font-semibold leading-snug">
                      Official portal unifying campus fests, craft exhibitions & double-entry treasury compliance.
                    </p>

                    <div className="pt-2 border-t border-black/10 flex items-center justify-between text-[11px] text-[#555555]">
                      <span>Dr. APJ Abdul Kalam Campus</span>
                      <span className="font-bold text-black">Bengaluru, KA</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3. OFFICIAL ANNOUNCEMENTS TICKER ================= */}
      {announcements.length > 0 && (
        <section className="max-w-[1240px] mx-auto px-4 sm:px-6 -mt-6 relative z-20">
          <div className="p-3.5 rounded-2xl bg-white border border-black/10 shadow-card flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-yellow-light/25 text-black flex items-center justify-center shrink-0 border border-black/10">
              <Bell className="w-4 h-4 text-black" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                Council Circular & Notice
              </span>
              <p className="text-xs font-bold text-black truncate">
                {announcements[0]?.title}: {announcements[0]?.content}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ================= 4. FLAGSHIP EVENTS DISCOVERY SECTION (#events) ================= */}
      <section id="events" className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-6 pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#777777] mb-1">
              <Compass className="w-4 h-4 text-black" />
              Flagship Schedule
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              Inter-Collegiate Cultural Fests & Hackathons
            </h2>
            <p className="text-xs sm:text-sm text-[#555555] mt-1">
              Book digital passes with instant QR check-in, 15-minute Seat Rescue waitlists, or join the volunteer crew.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by fest, track or campus..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'ALL', label: 'All Opportunities' },
            { id: 'CONFERENCE', label: 'Cultural Festivals & Star Nights' },
            { id: 'WORKSHOP', label: 'Workshops & Design Labs' },
            { id: 'HACKATHON', label: 'National Hackathons' },
            { id: 'MEMBERS_ONLY', label: 'Members Only Banquets' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`py-2 px-4 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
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
          <div className="text-center py-16 bg-[#fafafa] rounded-2xl border border-black/10">
            <Compass className="w-8 h-8 text-[#777777] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-black">No matching events found</h3>
            <p className="text-xs text-[#555555] mt-1">Try resetting search filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ================= 5. CAMPUS ARTISAN & CRAFT EXHIBITION SALES (#craft-exhibitions) ================= */}
      <section id="craft-exhibitions" className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-20">
        <div className="rounded-3xl bg-gradient-to-br from-amber-50/70 via-white to-blue-50/60 border border-black/10 p-6 sm:p-10 shadow-card">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-black/10 pb-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black mb-1">
                <Receipt className="w-4 h-4 text-accent" />
                Council Fundraising Program & Student Enterprise
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
                Campus Artisan Craft Exhibition & Sales
              </h2>
              <p className="text-xs sm:text-sm text-[#555555] mt-1.5 max-w-2xl leading-relaxed">
                Created by Council President and managed by appointed Event Heads. Student artisans conduct live sales
                of handmade crafts, pottery, Warli paintings, and accessories. Every customer purchase receives an
                official verified invoice that directly credits the council equipment fund.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {canGenerateInvoice ? (
                <button
                  onClick={() => {
                    setSelectedCampaignForInvoice(featuredCampaign);
                    setInvoiceModalOpen(true);
                  }}
                  className="py-3 px-5 rounded-full bg-accent hover:bg-accent/90 text-black text-xs font-bold border border-black/15 shadow-sm transition-all flex items-center gap-2"
                >
                  <Receipt className="w-4 h-4 text-black" />
                  Generate Customer Sale Invoice
                </button>
              ) : (
                <div className="p-3 rounded-2xl bg-white border border-black/10 text-xs text-[#555555]">
                  <span className="font-bold text-black block">Customer Invoicing Counter</span>
                  Managed by appointed Event Head at SAC Booth
                </div>
              )}
            </div>
          </div>

          {/* Exhibition Showcase Details & Live Sales Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
            {/* Left 7 Columns: Active Exhibition Program */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-white border border-black/10 p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-mid/10 text-green-mid border border-green-mid/20">
                    Live Active Exhibition
                  </span>
                  <span className="text-xs text-[#555555] font-medium">
                    Assigned Head: <strong className="text-black">{featuredCampaign?.headUser?.name || 'Shrinidhi M (Event Head)'}</strong>
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-black">
                    {featuredCampaign?.title || 'Pratibha 2026: Campus Artisan Craft Exhibition & Sale'}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] mt-2 leading-relaxed">
                    {featuredCampaign?.description ||
                      'Student artisans and craft clubs conduct live sales of handmade pottery, Warli art canvases, bookmarks, and handloom crafts. All customer purchases receive verified invoices that directly credit the student equipment fund.'}
                  </p>
                </div>

                {/* Sales Revenue Progress Bar */}
                <div className="space-y-2 pt-2 border-t border-black/10">
                  <div className="flex items-baseline justify-between text-xs">
                    <div>
                      <span className="text-2xl font-mono font-extrabold text-black">
                        ₹{currentSales.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-[#555555] ml-2">
                        invoiced revenue of ₹{targetSales.toLocaleString('en-IN')} target
                      </span>
                    </div>
                    <span className="font-mono font-bold text-black text-sm">{salesProgressPercent}% Achieved</span>
                  </div>

                  <div className="w-full h-3 bg-black/5 rounded-full overflow-hidden p-0.5 border border-black/10">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-700"
                      style={{ width: `${salesProgressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Craft Categories Offered */}
                <div className="pt-2 flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-[#fafafa] border border-black/10 font-medium text-[#333333]">
                    Handmade Pottery & Planters
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#fafafa] border border-black/10 font-medium text-[#333333]">
                    Warli Folk Paintings
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#fafafa] border border-black/10 font-medium text-[#333333]">
                    Macrame Bags & Bookmarks
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#fafafa] border border-black/10 font-medium text-[#333333]">
                    Laser-Engraved Wooden Crafts
                  </span>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Verified Customer Invoices Ledger Snippet */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-white border border-black/10 p-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-black/10 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-black" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-black">
                      Verified Customer Invoices
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black/5 text-[#555555]">
                    Direct Revenue Credit
                  </span>
                </div>

                {loadingInvoices ? (
                  <div className="py-8 flex justify-center">
                    <RotateCw className="w-5 h-5 text-black animate-spin" />
                  </div>
                ) : recentInvoices.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#555555]">
                    No invoices recorded yet. Event Head will issue upon sale.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentInvoices.slice(0, 3).map((inv) => (
                      <div
                        key={inv.id}
                        className="p-3 rounded-xl bg-[#fafafa] border border-black/10 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-black text-[11px]">
                            <span>{inv.receiptNumber}</span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/5 uppercase text-[#555555]">
                              {inv.paymentMode}
                            </span>
                          </div>
                          <p className="font-semibold text-black truncate mt-0.5">{inv.donorName}</p>
                          <p className="text-[10px] text-[#555555] truncate">{inv.notes || 'Craft items purchase'}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-extrabold text-sm text-black">
                            ₹{Number(inv.amount).toLocaleString('en-IN')}
                          </span>
                          <span className="block text-[9px] text-green-mid font-semibold">Credited</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-black/10 text-[11px] text-[#555555] flex items-center justify-between">
                  <span>Transparent Council Invoicing</span>
                  <span className="font-bold text-black">Hostinger DB Synced</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 6. OFFICIAL CAMPUS MERCHANDISE STORE (#merch) ================= */}
      <section id="merch" className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-6 pt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#777777] mb-1">
              <ShoppingBag className="w-4 h-4 text-black" />
              Official Campus Store
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              Collegiate Merchandise & Gear
            </h2>
            <p className="text-xs sm:text-sm text-[#555555] mt-1">
              Official 420 GSM hoodies, pure cotton heritage tees, and handloom canvas accessories. Pick up at SAC Desk.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#555555] bg-[#fafafa] px-3.5 py-2 rounded-xl border border-black/10">
            <MapPin className="w-4 h-4 text-black shrink-0" />
            <span>Pickup: SAC Student Store Desk, Central Quadrangle</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {merchItems.map((item) => (
            <MerchCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* ================= 7. COUNCIL GOVERNANCE & DUAL AUTHORIZATION (#governance) ================= */}
      <section id="governance" className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-20">
        <div className="rounded-3xl bg-[#fafafa] border border-black/10 p-8 sm:p-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#777777]">
              <Layers className="w-4 h-4 text-black" />
              Democratic Accountability
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              Student Council Dual-Authorization Architecture
            </h2>
            <p className="text-xs sm:text-sm text-[#555555]">
              Every rupee collected from tickets, merch, and craft exhibition invoices is managed under strict student
              council bylaws with dual authorization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-black/10 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-accent/20 border border-black/10 flex items-center justify-center font-bold text-sm text-black">
                01
              </div>
              <h3 className="text-base font-bold text-black">Council President</h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Appoints Event Heads, sanctions festival programs, creates craft exhibitions, and co-signs all
                disbursements and budget allocations with the Treasurer.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-black/10 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-yellow-light/25 border border-black/10 flex items-center justify-center font-bold text-sm text-black">
                02
              </div>
              <h3 className="text-base font-bold text-black">Council Treasurer</h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Maintains double-entry books, performs automated OCR verification on expense claims, and audits ticket,
                merchandise, and craft invoice collections.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-black/10 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-green-mid/20 border border-black/10 flex items-center justify-center font-bold text-sm text-black">
                03
              </div>
              <h3 className="text-base font-bold text-black">Event Heads & Volunteers</h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Execute cultural tracks and hackathons, validate entrance passes at QR scanner gates, manage craft
                exhibition sales, and generate customer invoices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 8. COLLEGIATE FAQS (#faqs) ================= */}
      <section id="faqs" className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-20 pb-20">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#777777]">
              <HelpCircle className="w-4 h-4 text-black" />
              Frequently Asked Questions
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              Collegiate Operations & Transparency
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-black">How does the 15-Minute Seat Rescue mechanism work?</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                If an attendee with a confirmed pass does not scan in within 15 minutes of an event start time, the seat
                is automatically surrendered and reassigned to the highest-ranking verified member on the waitlist.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-black">
                How does fundraising craft exhibition customer invoicing work?
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                The President creates the exhibition and assigns an Event Head. During the exhibition, when customers
                purchase student handmade crafts or art, the Event Head generates an official invoice. This invoice
                directly credits organization revenue and is audited by the Treasurer.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-black/10 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-black">How do I claim the 20% Student Pass discount?</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Upload your valid university ID card through the Student ID Verification deck. Once approved by the
                Executive Council, a 20% discount applies automatically to all ticket and pass checkouts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= INVOICE GENERATION MODAL ================= */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-3xl border border-black/15 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-black/10 bg-[#fafafa] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-black">Generate Exhibition Customer Invoice</h3>
                <p className="text-[11px] text-[#555555]">
                  Issue official sale invoice for craft purchase. Directly credits organization revenue.
                </p>
              </div>
              <button
                onClick={() => {
                  setInvoiceModalOpen(false);
                  setGeneratedInvoiceReceipt(null);
                }}
                className="p-1 rounded-lg text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {generatedInvoiceReceipt ? (
              <div className="p-6 space-y-5">
                <div className="p-5 rounded-2xl bg-green-mid/10 border border-green-mid/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-green-mid flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      INVOICE ISSUED & REVENUE BOOKED
                    </span>
                    <span className="font-mono text-xs font-bold text-black">
                      {generatedInvoiceReceipt.invoiceNumber}
                    </span>
                  </div>

                  <div className="border-t border-green-mid/20 pt-3 space-y-1.5 text-xs text-black">
                    <div className="flex justify-between">
                      <span className="text-[#555555]">Customer:</span>
                      <strong className="text-black">{generatedInvoiceReceipt.customerName}</strong>
                    </div>
                    {generatedInvoiceReceipt.customerContact && (
                      <div className="flex justify-between">
                        <span className="text-[#555555]">Contact:</span>
                        <span>{generatedInvoiceReceipt.customerContact}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#555555]">Items:</span>
                      <span className="text-right max-w-xs truncate">{generatedInvoiceReceipt.itemsPurchased}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#555555]">Payment Mode:</span>
                      <span className="font-mono font-bold uppercase">{generatedInvoiceReceipt.paymentMode}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-green-mid/20 text-sm font-extrabold font-mono">
                      <span>Total Amount Paid:</span>
                      <span>₹{Number(generatedInvoiceReceipt.amount).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2.5 rounded-full bg-white hover:bg-black/5 text-black font-bold text-xs border border-black/15 flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-4 h-4 text-black" />
                    Print Invoice Receipt
                  </button>
                  <button
                    onClick={() => {
                      setGeneratedInvoiceReceipt(null);
                      setInvoiceModalOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-full bg-black text-white hover:bg-black/90 font-bold text-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerateInvoice} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-black mb-1">Customer Phone / Email</label>
                    <input
                      type="text"
                      value={customerContact}
                      onChange={(e) => setCustomerContact(e.target.value)}
                      placeholder="+91 98450 12345"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-black mb-1">Payment Method</label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black bg-white focus:outline-none focus:border-black"
                    >
                      <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                      <option value="CASH">Cash at Desk</option>
                      <option value="CARD">Card POS</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">Items Purchased & Quantity *</label>
                  <input
                    type="text"
                    required
                    value={itemsPurchased}
                    onChange={(e) => setItemsPurchased(e.target.value)}
                    placeholder="e.g. 2x Hand-painted Terracotta Pots, 1x Warli Bookmark"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">Total Sale Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="10"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs font-mono font-bold text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div className="p-3 rounded-xl bg-accent/10 border border-black/10 text-[11px] text-[#444444] leading-relaxed">
                  Upon issuance, invoice <strong>#INV-EXH-...</strong> is recorded. The amount is immediately credited
                  to the Student Council treasury ledger and audited under exhibition sales revenue.
                </div>

                <button
                  type="submit"
                  disabled={invoicingLoading}
                  className="w-full py-3 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  {invoicingLoading ? (
                    <RotateCw className="w-4 h-4 animate-spin text-black" />
                  ) : (
                    <Receipt className="w-4 h-4 text-black" />
                  )}
                  Issue Invoice & Book Revenue (₹{invoiceAmount})
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
