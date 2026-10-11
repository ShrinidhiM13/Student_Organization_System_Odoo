import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { QRCodeSVG } from 'qrcode.react';
import {
  Award,
  Ticket,
  Calendar,
  ShieldCheck,
  Receipt,
  RotateCw,
  QrCode,
  Tag,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  ExternalLink,
  CreditCard,
  FileText,
  UploadCloud,
  ChevronRight,
  HeartHandshake,
  Megaphone,
  ShoppingBag
} from 'lucide-react';

export const MemberDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { setReceiptUploadOpen, setMembershipPlanModalOpen, setStudentVerificationOpen, addToast } = useUIStore();

  const [bookings, setBookings] = useState<any[]>([]);
  const [availableEvents, setAvailableEvents] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pass' | 'events' | 'announcements'>('pass');
  const [applyingVolunteerId, setApplyingVolunteerId] = useState<string | null>(null);

  const [verificationData, setVerificationData] = useState<{
    membershipStatus: 'ACTIVE' | 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE';
    studentApplication: any | null;
    activeSubscription: any | null;
  } | null>(null);

  const fetchMemberData = () => {
    Promise.all([
      api.get('/ticketing/my-bookings').catch(() => ({ data: { data: [] } })),
      api.get('/verification/my-status').catch(() => ({ data: { data: null } })),
      api.get('/events').catch(() => ({ data: { data: [] } })),
      api.get('/content/announcements').catch(() => ({ data: { data: [] } })),
    ])
      .then(([bookingsRes, statusRes, eventsRes, annRes]) => {
        setBookings(bookingsRes.data.data || []);
        if (statusRes.data?.data) {
          setVerificationData(statusRes.data.data);
        }
        setAvailableEvents(eventsRes.data.data || []);
        setAnnouncements(annRes.data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMemberData();
  }, []);

  const effectiveStatus =
    verificationData?.membershipStatus ||
    user?.membershipStatus ||
    (user?.studentApplication?.status as any) ||
    'PENDING';

  const studentApp = verificationData?.studentApplication || user?.studentApplication;

  const handleOpenClaim = () => {
    if (effectiveStatus !== 'ACTIVE' && effectiveStatus !== 'APPROVED') {
      addToast({
        type: 'warning',
        title: 'Action Restricted',
        message: 'Expense reimbursement claims require approved membership status.',
      });
      return;
    }
    setReceiptUploadOpen(true);
  };

  const handleVolunteerApply = async (eventId: string, eventTitle: string) => {
    setApplyingVolunteerId(eventId);
    try {
      await api.post(`/events/${eventId}/volunteer-apply`, {});
      addToast({
        type: 'success',
        title: 'Volunteer Application Submitted',
        message: `Your application to volunteer for "${eventTitle}" is registered. The Event Head has been notified!`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Application Error',
        message: err.response?.data?.message || 'Could not apply for volunteering',
      });
    } finally {
      setApplyingVolunteerId(null);
    }
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* ================= MEMBERSHIP STATUS NOTIFICATION BANNERS ================= */}
      {effectiveStatus === 'PENDING' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-200 border border-amber-300 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-amber-900" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-amber-950">Membership Status: Pending Administrative Approval</h3>
                <span className="text-[10px] font-bold uppercase bg-amber-200 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full">
                  Under Review
                </span>
              </div>
              <p className="text-xs text-amber-900/80 mt-1 max-w-2xl leading-relaxed">
                Your student credentials and ID card are currently queued for verification by the Club President.
                Member-only ticket discounts (20% off), voting access, and expense reimbursements will be unlocked once approved.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              onClick={() => setStudentVerificationOpen(true)}
              className="py-2 px-3.5 rounded-full bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Update ID Document</span>
            </button>
          </div>
        </div>
      )}

      {effectiveStatus === 'APPROVED' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-200 border border-sky-300 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-sky-900" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-sky-950">Student ID Approved! Complete Membership Dues</h3>
                <span className="text-[10px] font-bold uppercase bg-sky-200 text-sky-900 border border-sky-300 px-2 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
              <p className="text-xs text-sky-900/80 mt-1 max-w-2xl leading-relaxed">
                President has verified your collegiate status. Please activate your semester or annual tier membership plan
                to unlock full membership voting rights and event ticketing discounts.
              </p>
            </div>
          </div>
          <button
            onClick={() => setMembershipPlanModalOpen(true)}
            className="self-end sm:self-auto py-2 px-4 rounded-full bg-black hover:bg-sky-900 text-white border border-black text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Select Membership Plan</span>
          </button>
        </div>
      )}

      {/* Main Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-black" />
            <h1 className="text-xl font-bold text-black tracking-tight">Collegiate Member Portal</h1>
            <span className="text-[10px] font-bold uppercase bg-[#74ad00]/20 text-black border border-black px-2.5 py-0.5 rounded-full">
              Verified Member
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Access your verified digital student pass, participate or volunteer in events, and browse club communications.
          </p>
        </div>

        <button
          onClick={handleOpenClaim}
          className={`self-start sm:self-auto py-2 px-4 rounded-full border border-black text-xs font-bold transition-all flex items-center gap-1.5 ${
            effectiveStatus === 'PENDING' || effectiveStatus === 'REJECTED'
              ? 'bg-slate-100 text-slate-400 border-slate-300 cursor-not-allowed'
              : 'bg-[#74ad00] hover:bg-black hover:text-white text-black'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Submit Expense Claim</span>
        </button>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-black gap-2">
        <button
          onClick={() => setActiveTab('pass')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'pass'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Member Pass &amp; Tickets ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'events'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Upcoming Events (Participate &amp; Volunteer)
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'announcements'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          Club Announcements ({announcements.length})
        </button>
      </div>

      {/* ================= TAB 1: MEMBER PASS & BOOKED TICKETS ================= */}
      {activeTab === 'pass' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Digital Membership Pass Card */}
          <div className="rounded-2xl bg-white border border-black text-black p-6 flex flex-col justify-between shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-black pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-black" />
                  <span className="font-bold text-sm tracking-wide">SKYLINE STUDENT PASS</span>
                </div>
                <span className="text-[10px] font-mono uppercase bg-slate-100 border border-black px-2 py-0.5 rounded-full font-bold">
                  TERM 2025-26
                </span>
              </div>

              <div className="flex items-center gap-4 pt-2">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-14 h-14 rounded-full object-cover border border-black"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#6ca2fc] border border-black flex items-center justify-center text-lg font-bold text-black">
                    {user?.name?.charAt(0).toUpperCase() || 'M'}
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-base leading-tight text-black">{user?.name}</h3>
                  <p className="text-xs text-[#555555]">{user?.email}</p>
                  <p className="text-[11px] font-mono text-black font-semibold mt-1">
                    SRN: {studentApp?.studentIdNumber || user?.studentIdNumber || 'Under Review'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-black text-xs space-y-1.5">
                <div className="text-[11px] text-black">
                  <strong>Institution:</strong> {studentApp?.institution || user?.institution || user?.collegeName || 'Skyline Institute of Technology'}
                </div>
                <div className="text-[11px] text-black">
                  <strong>Program:</strong> {studentApp?.academicProgram || user?.academicProgram || user?.department || 'Computer Science & Engineering'}
                </div>
                <div className="text-[11px] text-black">
                  <strong>Grad Year:</strong> {studentApp?.graduationYear || user?.graduationYear || 2027}
                </div>
              </div>

              {studentApp?.idDocumentUrl && (
                <div className="p-2.5 rounded-xl bg-slate-50 border border-black/15 text-xs">
                  <span className="text-[10px] text-[#555555] block font-semibold mb-1">Attached ID Card:</span>
                  <a
                    href={studentApp.idDocumentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-black hover:underline flex items-center gap-1 font-mono font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Uploaded Document</span>
                  </a>
                </div>
              )}
            </div>

            {/* Membership QR & Status */}
            <div className="pt-6 border-t border-black flex items-center justify-between mt-4">
              <div className="p-2 bg-white rounded-lg border border-black">
                <QRCodeSVG
                  value={`MEMBER_${effectiveStatus}:${user?.id || 'ID'}:${studentApp?.studentIdNumber || user?.email || 'MEMBER'}`}
                  size={64}
                  level="M"
                />
              </div>
              <div className="text-right">
                <span className="text-[10px] text-[#555555] block uppercase font-medium">Status</span>
                {effectiveStatus === 'ACTIVE' && (
                  <span className="text-xs font-bold text-[#74ad00] flex items-center gap-1 justify-end">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified &amp; Active
                  </span>
                )}
                {effectiveStatus === 'PENDING' && (
                  <span className="text-xs font-bold text-amber-700 flex items-center gap-1 justify-end">
                    <Clock className="w-3.5 h-3.5" />
                    Pending Approval
                  </span>
                )}
                {effectiveStatus === 'APPROVED' && (
                  <span className="text-xs font-bold text-sky-700 flex items-center gap-1 justify-end">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approved (Pay Dues)
                  </span>
                )}
                {effectiveStatus === 'REJECTED' && (
                  <span className="text-xs font-bold text-rose-700 flex items-center gap-1 justify-end">
                    <XCircle className="w-3.5 h-3.5" />
                    Rejected
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right 2 Columns: My Tickets & Bookings */}
          <div className="lg:col-span-2 rounded-2xl bg-white border border-black p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <Ticket className="w-4 h-4 text-black" />
                My Registered Event Tickets ({bookings.length})
              </h3>
              <span className="text-xs text-[#555555]">Present digital QR pass at registration desk</span>
            </div>

            {loading ? (
              <div className="py-12 flex justify-center">
                <RotateCw className="w-6 h-6 text-black animate-spin" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-black">
                <Ticket className="w-8 h-8 text-[#555555] mx-auto mb-2" />
                <p className="text-xs text-[#555555]">You haven't booked any event tickets yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 rounded-xl border border-black flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white hover:bg-slate-50 transition-colors"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-black bg-white border border-black px-2.5 py-0.5 rounded-full">
                        {booking.event?.category || 'Conference'}
                      </span>
                      <h4 className="text-sm font-bold text-black">{booking.event?.title}</h4>
                      <div className="flex items-center gap-3 text-xs text-[#555555]">
                        <span>Venue: {booking.event?.venue}</span>
                        <span>•</span>
                        <span>Seats: {booking.quantity}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-[#555555] uppercase">Pass Code</span>
                        <p className="text-xs font-mono font-bold text-black">
                          {booking.bookingReference}
                        </p>
                        <span className="text-[10px] text-[#74ad00] bg-white border border-[#74ad00] px-2 py-0.5 rounded-full font-semibold">
                          {booking.status}
                        </span>
                      </div>

                      <div className="p-1.5 bg-white rounded-lg border border-black">
                        <QRCodeSVG
                          value={booking.qrCodeData || booking.bookingReference}
                          size={56}
                          level="M"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: UPCOMING EVENTS (TWO BUTTONS: PARTICIPATE / VOLUNTEER) ================= */}
      {activeTab === 'events' && (
        <div className="rounded-2xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <Calendar className="w-4 h-4 text-black" />
                Club Events Directory &amp; Opportunities
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Join as an active attendee with member discounts, or volunteer your skills with the organizing crew.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {availableEvents.length === 0 ? (
              <p className="text-xs text-[#555555] py-8 text-center col-span-2">No upcoming club events listed.</p>
            ) : (
              availableEvents.map((ev) => (
                <div key={ev.id} className="p-4 rounded-xl border border-black bg-slate-50 space-y-3 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase bg-white border border-black px-2 py-0.5 rounded-full text-black">
                        {ev.accessType === 'MEMBERS_ONLY' ? 'Exclusive: Members Only' : 'Open to All'}
                      </span>
                      <span className="font-mono text-xs font-bold text-black">
                        {Number(ev.ticketPrice) === 0 ? 'FREE ADMISSION' : `₹${ev.ticketPrice}`}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-black">{ev.title}</h4>
                    <p className="text-xs text-[#555555] line-clamp-2">{ev.description}</p>
                    <div className="text-[11px] text-[#777777] font-mono">
                      Location: {ev.location || 'Campus Auditorium'}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-black/10 flex gap-2">
                    <a
                      href="#tickets"
                      onClick={(e) => {
                        e.preventDefault();
                        addToast({
                          type: 'info',
                          title: 'Ticket Selection',
                          message: `Directing to tickets for "${ev.title}". Member discount (20% off) applied!`,
                        });
                      }}
                      className="flex-1 py-2 text-center rounded-full bg-black text-white hover:bg-slate-800 text-xs font-bold transition-all"
                    >
                      Participate / Ticket
                    </a>
                    <button
                      type="button"
                      disabled={applyingVolunteerId === ev.id}
                      onClick={() => handleVolunteerApply(ev.id, ev.title)}
                      className="flex-1 py-2 rounded-full border border-black bg-white hover:bg-[#6ca2fc] hover:text-black text-xs font-bold transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1"
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      {applyingVolunteerId === ev.id ? 'Applying...' : 'Volunteer'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: CLUB ANNOUNCEMENTS ================= */}
      {activeTab === 'announcements' && (
        <div className="rounded-2xl bg-white border border-black p-6 space-y-4">
          <h3 className="text-sm font-bold text-black flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-black" />
            Official Club Announcements &amp; Schedules ({announcements.length})
          </h3>

          <div className="space-y-3">
            {announcements.length === 0 ? (
              <p className="text-xs text-[#555555] py-8 text-center">No official club announcements posted yet.</p>
            ) : (
              announcements.map((ann) => (
                <div key={ann.id} className="p-4 rounded-xl border border-black bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase bg-slate-100 border border-black px-2 py-0.5 rounded-full">
                      {ann.targetAudience}
                    </span>
                    <span className="text-[11px] font-mono text-[#555555]">
                      {new Date(ann.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-black">{ann.title}</h4>
                  <p className="text-xs text-[#444444] whitespace-pre-line leading-relaxed">{ann.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
