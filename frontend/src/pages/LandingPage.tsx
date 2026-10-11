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
  Menu,
  X,
  Users,
  CheckCircle2,
  Receipt,
  Layers,
  HelpCircle,
  MapPin,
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
        title: 'Customer Invoice Generated',
        message: `Invoice #${invData.invoiceNumber} recorded. ₹${invoiceAmount} credited to council revenue.`,
      });

      fetchLandingData();
      if (campaignId) fetchCampaignInvoices(campaignId);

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
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-accent/20">
      {/* ================= 1. REFINED NAVBAR ================= */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Left: Actual Project Logo */}
          <a href="#" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/Skyline Student Organization System Logo.png"
              alt="Skyline Student Organization System"
              className="h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-102"
            />
            <div className="hidden sm:block">
              <span className="font-bold text-sm tracking-tight text-slate-900 block leading-tight">
                Skyline
              </span>
              <span className="text-[11px] text-slate-500 block leading-tight">
                Student Organization
              </span>
            </div>
          </a>

          {/* Center: Clean Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-xs font-medium text-slate-600">
            <a
              href="#events"
              className="px-3.5 py-2 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Events
            </a>
            <a
              href="#merch"
              className="px-3.5 py-2 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Merchandise
            </a>
            <a
              href="#craft-exhibitions"
              className="px-3.5 py-2 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Craft Exhibition
            </a>
            <a
              href="#governance"
              className="px-3.5 py-2 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Governance
            </a>
            <a
              href="#faqs"
              className="px-3.5 py-2 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              FAQs
            </a>
          </nav>

          {/* Right: Authentication Actions */}
          <div className="flex items-center gap-2.5">
            {!isAuthenticated ? (
              <>

                <button
                  onClick={() => openAuthModal('login')}
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900 px-3.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuthModal('signup', 'MEMBER')}
                  className="text-xs font-semibold text-slate-900 bg-accent hover:bg-accent/90 border border-slate-300 px-4 py-1.5 rounded-lg shadow-xs transition-colors"
                >
                  Join Skyline
                </button>
              </>
            ) : (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="text-xs font-semibold text-slate-900 bg-accent hover:bg-accent/90 border border-slate-300 px-4 py-1.5 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 animate-in fade-in duration-150">
            <nav className="flex flex-col space-y-1">
              <a
                href="#events"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Events
              </a>
              <a
                href="#merch"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Merchandise Store
              </a>
              <a
                href="#craft-exhibitions"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Craft Exhibition & Invoicing
              </a>
              <a
                href="#governance"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Council Governance
              </a>
              <a
                href="#faqs"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                FAQs
              </a>
            </nav>
            {!isAuthenticated && (
              <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileNavOpen(false);
                      openAuthModal('login');
                    }}
                    className="py-2 px-3 rounded-lg text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-center"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setMobileNavOpen(false);
                      openAuthModal('signup', 'MEMBER');
                    }}
                    className="py-2 px-3 rounded-lg text-xs font-semibold text-slate-900 bg-accent hover:bg-accent/90 border border-slate-300 text-center"
                  >
                    Join Skyline
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* ================= 2. HERO SECTION WITH AUTHENTIC STUDENT GROUP PHOTO ================= */}
      <section className="border-b border-slate-200 py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Heading and Context */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span>Skyline Student Organization • Bengaluru Campus</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Empowering Campus Life, Student Events & Leadership
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                The central platform for Skyline student activities. Browse upcoming cultural festivals and technical hackathons,
                order official collegiate apparel, support student artisan craft exhibitions with verified invoicing,
                and inspect transparent organization governance.
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#events"
                  className="py-2.5 px-5 rounded-lg bg-accent hover:bg-accent/90 text-slate-900 font-bold text-xs border border-slate-300 shadow-xs transition-colors flex items-center gap-2"
                >
                  Explore Events
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>

                <a
                  href="#merch"
                  className="py-2.5 px-4 rounded-lg bg-white hover:bg-slate-100 text-slate-800 font-semibold text-xs border border-slate-200 transition-colors flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-slate-700" />
                  Campus Merchandise
                </a>

                {!isAuthenticated ? (
                  <button
                    onClick={() => openAuthModal('signup', 'VOLUNTEER')}
                    className="py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs border border-slate-200 transition-colors flex items-center gap-2"
                  >
                    <Users className="w-4 h-4 text-slate-700" />
                    Volunteer With Us
                  </button>
                ) : (
                  <a
                    href="#craft-exhibitions"
                    className="py-2.5 px-4 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold text-xs border border-emerald-200 transition-colors flex items-center gap-2"
                  >
                    <Receipt className="w-4 h-4 text-emerald-700" />
                    Exhibition Desk
                  </a>
                )}
              </div>

              {/* Guarantee Bar */}
              <div className="pt-4 flex flex-wrap items-center gap-5 text-xs text-slate-600 font-medium border-t border-slate-200">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Verified QR Check-in
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-accent" />
                  15-Min Seat Rescue Hold
                </span>
                <span className="flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-slate-700" />
                  Invoiced Revenue Ledger
                </span>
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-600" />
                  20% Student Pass Discount
                </span>
              </div>
            </div>

            {/* Right Column: Authentic Student Group Photograph */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                <img
                  src="/Diverse Students United for Learning.png"
                  alt="Skyline Student Community"
                  className="w-full h-auto max-h-[460px] object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3. MEMBERSHIP BENEFITS SECTION ================= */}
      <section className="border-y border-slate-200/80 bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Exclusive Student Privileges
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
                Collegiate Membership Benefits
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                Unlock verified student status, discounted access to flagship hackathons, express check-in, and institutional voting rights with official Skyline membership.
              </p>
            </div>
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  openAuthModal('signup', 'MEMBER');
                } else {
                  setMembershipPlanModalOpen(true);
                }
              }}
              className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Explore Membership Plans (₹200 / ₹2000)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 text-amber-900 flex items-center justify-center font-bold text-sm mb-4">
                <Ticket className="w-5 h-5 text-amber-800" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">20% Flat Pass Discount</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Save 20% on all national conferences, technical summits, and workshops with automatic member pricing applied.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
              <div className="w-10 h-10 rounded-xl bg-sky-100 border border-sky-200 text-sky-900 flex items-center justify-center font-bold text-sm mb-4">
                <ShieldCheck className="w-5 h-5 text-sky-800" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Digital Student Pass & QR</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Verified digital identification card with unique university SRN, scannable QR pass, and active term credentials.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-900 flex items-center justify-center font-bold text-sm mb-4">
                <Clock className="w-5 h-5 text-emerald-800" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Seat Rescue Priority</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                First-in-line auto-reallocation queue with 15-minute reservation windows whenever seats open up in sold-out events.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all">
              <div className="w-10 h-10 rounded-xl bg-purple-100 border border-purple-200 text-purple-900 flex items-center justify-center font-bold text-sm mb-4">
                <Users className="w-5 h-5 text-purple-800" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Governance & Elections</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Eligible to run for club leadership and vote in annual presidential executive council elections and policy referendums.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3. OFFICIAL ANNOUNCEMENTS ================= */}
      {announcements.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Official Notice
              </span>
              <p className="text-xs font-semibold text-slate-800 truncate">
                {announcements[0]?.title}: {announcements[0]?.content}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ================= 4. EVENTS DISCOVERY (#events) ================= */}
      <section id="events" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6 pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              <Compass className="w-4 h-4 text-slate-700" />
              Schedule & Passes
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Campus Events, Cultural Fests & Hackathons
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Book digital passes with instant QR check-in and 15-minute Seat Rescue waitlist reallocations.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or venue..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400 transition-colors bg-white"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'ALL', label: 'All Opportunities' },
            { id: 'CONFERENCE', label: 'Cultural Festivals' },
            { id: 'WORKSHOP', label: 'Workshops & Labs' },
            { id: 'HACKATHON', label: 'Hackathons' },
            { id: 'MEMBERS_ONLY', label: 'Members Only' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`py-1.5 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="flex justify-center py-16">
            <RotateCw className="w-8 h-8 text-slate-700 animate-spin" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-xl border border-slate-200">
            <Compass className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No matching events found</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting search filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ================= 5. ARTISAN CRAFT EXHIBITION & INVOICING (#craft-exhibitions) ================= */}
      <section id="craft-exhibitions" className="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                <Receipt className="w-4 h-4 text-slate-700" />
                Fundraising Program & Student Enterprise
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Campus Artisan Craft Exhibition & Sales
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Created by Council President and managed by appointed Event Heads. Student artisans conduct live sales
                of handmade pottery, paintings, and accessories. Every customer purchase receives an official verified
                invoice that directly credits the student equipment fund.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {canGenerateInvoice ? (
                <button
                  onClick={() => {
                    setSelectedCampaignForInvoice(featuredCampaign);
                    setInvoiceModalOpen(true);
                  }}
                  className="py-2.5 px-4 rounded-lg bg-accent hover:bg-accent/90 text-slate-900 text-xs font-bold border border-slate-300 shadow-xs transition-colors flex items-center gap-2"
                >
                  <Receipt className="w-4 h-4 text-slate-900" />
                  Generate Customer Sale Invoice
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900 block">Customer Invoicing Counter</span>
                  Managed by appointed Event Head at the campus booth
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
            {/* Left 7 Columns: Active Exhibition Program */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Active Exhibition
                  </span>
                  <span className="text-xs text-slate-600 font-medium">
                    Assigned Head: <strong className="text-slate-900">{featuredCampaign?.headUser?.name || 'Shrinidhi M (Event Head)'}</strong>
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {featuredCampaign?.title || 'Pratibha 2026: Campus Artisan Craft Exhibition & Sale'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    {featuredCampaign?.description ||
                      'Student artisans and craft clubs conduct live sales of handmade pottery, Warli art canvases, bookmarks, and handloom crafts. All customer purchases receive verified invoices that directly credit the student equipment fund.'}
                  </p>
                </div>

                {/* Sales Revenue Progress Bar */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <div className="flex items-baseline justify-between text-xs">
                    <div>
                      <span className="text-2xl font-mono font-extrabold text-slate-900">
                        ₹{currentSales.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-500 ml-2">
                        invoiced revenue of ₹{targetSales.toLocaleString('en-IN')} target
                      </span>
                    </div>
                    <span className="font-mono font-bold text-slate-800 text-sm">{salesProgressPercent}% Achieved</span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-500"
                      style={{ width: `${salesProgressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Craft Categories Offered */}
                <div className="pt-2 flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700">
                    Handmade Pottery & Planters
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700">
                    Warli Folk Paintings
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700">
                    Macrame Bags & Bookmarks
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700">
                    Laser-Engraved Wooden Crafts
                  </span>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Verified Customer Invoices Ledger */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-slate-700" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Verified Customer Invoices
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    Direct Ledger Credit
                  </span>
                </div>

                {loadingInvoices ? (
                  <div className="py-8 flex justify-center">
                    <RotateCw className="w-5 h-5 text-slate-700 animate-spin" />
                  </div>
                ) : recentInvoices.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500">
                    No invoices recorded yet. Event Head will issue upon sale.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentInvoices.slice(0, 3).map((inv) => (
                      <div
                        key={inv.id}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-mono font-semibold text-slate-900 text-[11px]">
                            <span>{inv.receiptNumber}</span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-200 uppercase text-slate-700">
                              {inv.paymentMode}
                            </span>
                          </div>
                          <p className="font-semibold text-slate-900 truncate mt-0.5">{inv.donorName}</p>
                          <p className="text-[10px] text-slate-500 truncate">{inv.notes || 'Craft items purchase'}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            ₹{Number(inv.amount).toLocaleString('en-IN')}
                          </span>
                          <span className="block text-[9px] text-emerald-700 font-semibold">Credited</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
                  <span>Transparent Council Invoicing</span>
                  <span className="font-semibold text-slate-700">Hostinger DB Synced</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 6. OFFICIAL MERCHANDISE STORE (#merch) ================= */}
      <section id="merch" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6 pt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              <ShoppingBag className="w-4 h-4 text-slate-700" />
              Official Campus Store
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Collegiate Merchandise & Gear
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Official 420 GSM hoodies, pure cotton heritage tees, and handloom canvas accessories.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
            <MapPin className="w-4 h-4 text-slate-700 shrink-0" />
            <span>Pickup: Student Store Desk, Central Quadrangle</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {merchItems.map((item) => (
            <MerchCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* ================= 7. COUNCIL GOVERNANCE & DUAL AUTHORIZATION (#governance) ================= */}
      <section id="governance" className="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 sm:p-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Layers className="w-4 h-4 text-slate-700" />
              Democratic Accountability
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Student Council Dual-Authorization Architecture
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Every rupee collected from tickets, merchandise, and craft exhibition invoices is managed under strict student
              council bylaws with dual authorization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-3 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-accent/20 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-900">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900">Council President</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Appoints Event Heads, sanctions festival programs, creates craft exhibitions, and co-signs all
                disbursements and budget allocations with the Treasurer.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-3 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center font-bold text-xs text-amber-900">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900">Council Treasurer</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Maintains double-entry books, audits receipts and expense claims, and oversees ticket,
                merchandise, and craft invoice collections.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-3 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center font-bold text-xs text-emerald-900">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900">Event Heads & Volunteers</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Execute cultural tracks and hackathons, validate entrance passes at QR scanner gates, manage craft
                exhibition sales, and generate customer invoices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 8. COLLEGIATE FAQS (#faqs) ================= */}
      <section id="faqs" className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-20">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <HelpCircle className="w-4 h-4 text-slate-700" />
              Frequently Asked Questions
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Collegiate Operations & Transparency
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-slate-900">How does the 15-Minute Seat Rescue mechanism work?</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                If an attendee with a confirmed pass does not scan in within 15 minutes of an event start time, the seat
                is automatically surrendered and reassigned to the highest-ranking verified member on the waitlist.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-slate-900">
                How does fundraising craft exhibition customer invoicing work?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                The President creates the exhibition and assigns an Event Head. During the exhibition, when customers
                purchase student handmade crafts or art, the Event Head generates an official invoice. This invoice
                directly credits organization revenue and is audited by the Treasurer.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
              <h4 className="text-sm font-bold text-slate-900">How do I claim the 20% Student Pass discount?</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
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
          <div className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Generate Exhibition Customer Invoice</h3>
                <p className="text-[11px] text-slate-500">
                  Issue official sale invoice for craft purchase. Directly credits organization revenue.
                </p>
              </div>
              <button
                onClick={() => {
                  setInvoiceModalOpen(false);
                  setGeneratedInvoiceReceipt(null);
                }}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {generatedInvoiceReceipt ? (
              <div className="p-6 space-y-5">
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      INVOICE ISSUED & REVENUE BOOKED
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {generatedInvoiceReceipt.invoiceNumber}
                    </span>
                  </div>

                  <div className="border-t border-emerald-200 pt-3 space-y-1.5 text-xs text-slate-900">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Customer:</span>
                      <strong className="text-slate-900">{generatedInvoiceReceipt.customerName}</strong>
                    </div>
                    {generatedInvoiceReceipt.customerContact && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Contact:</span>
                        <span>{generatedInvoiceReceipt.customerContact}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-600">Items:</span>
                      <span className="text-right max-w-xs truncate">{generatedInvoiceReceipt.itemsPurchased}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Payment Mode:</span>
                      <span className="font-mono font-bold uppercase">{generatedInvoiceReceipt.paymentMode}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-emerald-200 text-sm font-extrabold font-mono">
                      <span>Total Amount Paid:</span>
                      <span>₹{Number(generatedInvoiceReceipt.amount).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-900 font-bold text-xs border border-slate-300 flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-4 h-4 text-slate-700" />
                    Print Invoice Receipt
                  </button>
                  <button
                    onClick={() => {
                      setGeneratedInvoiceReceipt(null);
                      setInvoiceModalOpen(false);
                    }}
                    className="flex-1 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerateInvoice} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Customer Phone / Email</label>
                    <input
                      type="text"
                      value={customerContact}
                      onChange={(e) => setCustomerContact(e.target.value)}
                      placeholder="+91 98450 12345"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Payment Method</label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-400"
                    >
                      <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                      <option value="CASH">Cash at Desk</option>
                      <option value="CARD">Card POS</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Items Purchased & Quantity *</label>
                  <input
                    type="text"
                    required
                    value={itemsPurchased}
                    onChange={(e) => setItemsPurchased(e.target.value)}
                    placeholder="e.g. 2x Hand-painted Terracotta Pots, 1x Warli Bookmark"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Total Sale Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="10"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                  Upon issuance, official invoice <strong>#INV-EXH-...</strong> is recorded. The amount is immediately credited
                  to the Student Council treasury ledger and audited under exhibition sales revenue.
                </div>

                <button
                  type="submit"
                  disabled={invoicingLoading}
                  className="w-full py-2.5 rounded-lg bg-accent hover:bg-accent/90 text-slate-900 font-bold text-xs border border-slate-300 shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  {invoicingLoading ? (
                    <RotateCw className="w-4 h-4 animate-spin text-slate-900" />
                  ) : (
                    <Receipt className="w-4 h-4 text-slate-900" />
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
