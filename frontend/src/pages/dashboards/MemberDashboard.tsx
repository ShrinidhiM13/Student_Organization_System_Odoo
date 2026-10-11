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
  ShoppingBag,
  Download,
  X,
  MapPin
} from 'lucide-react';

export const MemberDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { setReceiptUploadOpen, setMembershipPlanModalOpen, setStudentVerificationOpen, addToast } = useUIStore();

  const [bookings, setBookings] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [membershipHistory, setMembershipHistory] = useState<{ subscriptions: any[]; transactions: any[] }>({
    subscriptions: [],
    transactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [verificationData, setVerificationData] = useState<{
    membershipStatus: 'ACTIVE' | 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE';
    studentApplication: any | null;
    activeSubscription: any | null;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/ticketing/my-bookings').catch(() => ({ data: { data: [] } })),
      api.get('/verification/my-status').catch(() => ({ data: { data: null } })),
      api.get('/memberships/history').catch(() => ({ data: { data: { subscriptions: [], transactions: [] } } })),
      api.get('/merchandise/my-orders').catch(() => ({ data: { data: [] } })),
      api.get('/auth/me').catch(() => ({ data: { data: null } })),
    ])
      .then(([bookingsRes, statusRes, memRes, ordersRes, meRes]) => {
        setBookings(bookingsRes.data.data || []);
        if (statusRes.data?.data) {
          setVerificationData(statusRes.data.data);
        }
        if (memRes.data?.data) {
          setMembershipHistory(memRes.data.data);
        }
        if (ordersRes.data?.data) {
          setOrders(ordersRes.data.data);
        }
        if (meRes.data?.data) {
          useAuthStore.getState().updateUser(meRes.data.data);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const effectiveStatus =
    verificationData?.membershipStatus ||
    user?.membershipStatus ||
    (user?.studentApplication?.status as any) ||
    (user?.isStudentVerified ? 'APPROVED' : 'PENDING');

  const studentApp = verificationData?.studentApplication || user?.studentApplication;

  const handleOpenClaim = () => {
    if (
      effectiveStatus !== 'ACTIVE' &&
      effectiveStatus !== 'APPROVED' &&
      !user?.isStudentVerified &&
      studentApp?.status !== 'APPROVED'
    ) {
      addToast({
        type: 'warning',
        title: 'Action Restricted',
        message: 'Expense reimbursement claims require approved membership status.',
      });
      return;
    }
    setReceiptUploadOpen(true);
  };

  const handleDownloadPass = (booking: any) => {
    const ticketRef = booking.bookingReference || 'SKYLINE-PASS';
    const qrData = booking.qrCodeData || booking.bookingReference;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Skyline Pass - ${booking.event?.title || 'Event'}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; margin: 0; padding: 40px; color: #0f172a; display: flex; justify-content: center; }
            .ticket-card { background: #ffffff; border: 2px solid #000000; border-radius: 16px; max-width: 480px; width: 100%; padding: 32px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
            .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 16px; margin-bottom: 24px; }
            .logo-text { font-size: 20px; font-weight: 900; letter-spacing: -0.5px; }
            .badge { background: #e2e8f0; border: 1px solid #000; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
            .title { font-size: 18px; font-weight: 800; margin-bottom: 8px; }
            .details { font-size: 13px; color: #475569; margin-bottom: 24px; line-height: 1.6; }
            .qr-box { background: #fff; border: 2px solid #000; border-radius: 12px; padding: 16px; display: inline-block; margin-bottom: 20px; text-align: center; }
            .ref-code { font-family: monospace; font-size: 14px; font-weight: bold; letter-spacing: 1px; margin-top: 8px; }
            .footer { border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 11px; color: #64748b; text-align: center; }
          </style>
        </head>
        <body>
          <div class="ticket-card">
            <div class="header">
              <div class="logo-text">SKYLINE</div>
              <div class="badge">OFFICIAL DIGITAL PASS</div>
            </div>
            <div class="title">${booking.event?.title || 'Event Pass'}</div>
            <div class="details">
              <strong>Attendee:</strong> ${user?.name || 'Member'}<br/>
              <strong>Venue:</strong> ${booking.event?.venue || booking.event?.location || 'Auditorium'}<br/>
              <strong>Seats:</strong> ${booking.quantity}<br/>
              <strong>Pass Ref:</strong> ${ticketRef}
            </div>
            <div style="text-align: center;">
              <div class="qr-box">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}" alt="QR Code" width="180" height="180" />
                <div class="ref-code">${ticketRef}</div>
              </div>
            </div>
            <div class="footer">
              Present this pass at campus entry desk. Verified by Skyline Student Organization.
            </div>
          </div>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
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
              <span>Update Credentials</span>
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
                <h3 className="text-sm font-bold text-sky-950">Student Verification Approved!</h3>
                <span className="text-[10px] font-bold uppercase bg-sky-200 text-sky-900 border border-sky-300 px-2 py-0.5 rounded-full">
                  Dues Payment Required
                </span>
              </div>
              <p className="text-xs text-sky-900/80 mt-1 max-w-2xl leading-relaxed">
                Your student ID has been verified by the President. To activate your digital membership pass and claim your 20% event discounts, please select your monthly (₹200) or annual (₹2000) membership dues plan.
              </p>
            </div>
          </div>
          <button
            onClick={() => setMembershipPlanModalOpen(true)}
            className="self-end sm:self-auto py-2.5 px-4 rounded-full bg-black hover:bg-black/80 text-white text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <CreditCard className="w-4 h-4" />
            <span>Select Plan & Pay Dues</span>
          </button>
        </div>
      )}

      {effectiveStatus === 'REJECTED' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-200 border border-rose-300 flex items-center justify-center shrink-0">
              <XCircle className="w-5 h-5 text-rose-900" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-rose-950">Membership Verification Rejected</h3>
                <span className="text-[10px] font-bold uppercase bg-rose-200 text-rose-900 border border-rose-300 px-2 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
              <p className="text-xs text-rose-900/80 mt-1 max-w-2xl leading-relaxed">
                {studentApp?.rejectionReason
                  ? `Reason provided: "${studentApp.rejectionReason}". Please re-upload a clear and valid university ID card.`
                  : 'Your submitted credentials could not be verified by the council. Please re-submit your student ID card.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setStudentVerificationOpen(true)}
            className="self-end sm:self-auto py-2 px-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Re-upload Student ID</span>
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-black" />
            <h1 className="text-xl font-bold text-black">Collegiate Member Portal</h1>
            {effectiveStatus === 'ACTIVE' && (
              <span className="text-[10px] font-bold uppercase bg-[#74ad00]/20 text-black border border-black px-2.5 py-0.5 rounded-full">
                Active Member Pass
              </span>
            )}
            {effectiveStatus === 'PENDING' && (
              <span className="text-[10px] font-bold uppercase bg-amber-200 text-amber-900 border border-amber-400 px-2.5 py-0.5 rounded-full">
                Pending Approval
              </span>
            )}
            {effectiveStatus === 'APPROVED' && (
              <span className="text-[10px] font-bold uppercase bg-sky-200 text-sky-900 border border-sky-400 px-2.5 py-0.5 rounded-full">
                Approved (Dues Pending)
              </span>
            )}
            {effectiveStatus === 'REJECTED' && (
              <span className="text-[10px] font-bold uppercase bg-rose-200 text-rose-900 border border-rose-400 px-2.5 py-0.5 rounded-full">
                Rejected
              </span>
            )}
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Welcome back, {user?.name}. Manage your collegiate credentials, tickets, and student benefits.
          </p>
        </div>

        <button
          onClick={handleOpenClaim}
          disabled={effectiveStatus === 'PENDING' || effectiveStatus === 'REJECTED'}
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
                  Verified & Active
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

        {/* Right 2 Columns: Tabs / Sections */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: My Registered Event Tickets */}
          <div className="rounded-2xl bg-white border border-black p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <Ticket className="w-4 h-4 text-black" />
                My Registered Event Tickets ({bookings.length})
              </h3>
              <span className="text-xs text-[#555555]">Click pass to view full QR code or download</span>
            </div>

            {loading ? (
              <div className="py-12 flex justify-center">
                <RotateCw className="w-6 h-6 text-black animate-spin" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-xl border border-black">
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

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-[#555555] uppercase">Pass Code</span>
                        <p className="text-xs font-mono font-bold text-black">
                          {booking.bookingReference}
                        </p>
                        <span className="text-[10px] text-[#74ad00] bg-white border border-[#74ad00] px-2 py-0.5 rounded-full font-semibold">
                          {booking.status}
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedTicket(booking)}
                        className="p-1.5 bg-white rounded-lg border border-black hover:scale-105 transition-transform"
                        title="View Full Size QR & Download Pass"
                      >
                        <QRCodeSVG
                          value={booking.qrCodeData || booking.bookingReference}
                          size={54}
                          level="M"
                        />
                      </button>

                      <button
                        onClick={() => handleDownloadPass(booking)}
                        className="p-2 rounded-lg border border-black bg-slate-100 hover:bg-black hover:text-white transition-colors"
                        title="Download / Print Ticket Pass"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Membership History & Payment Ledger */}
          <div className="rounded-2xl bg-white border border-black p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-black" />
                Membership Payment History
              </h3>
              <button
                onClick={() => setMembershipPlanModalOpen(true)}
                className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1"
              >
                <span>Renew / Change Plan</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {membershipHistory.subscriptions.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-xl border border-black">
                <CreditCard className="w-7 h-7 text-[#555555] mx-auto mb-1.5" />
                <p className="text-xs text-[#555555]">No membership payment records found.</p>
                <button
                  onClick={() => setMembershipPlanModalOpen(true)}
                  className="mt-2.5 px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold hover:bg-black transition-all"
                >
                  View Membership Plans (₹200 / ₹2000)
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {membershipHistory.subscriptions.map((sub: any) => (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-xl border border-black/15 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-black text-sm">
                          {sub.plan?.name || 'Club Membership'}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            sub.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-slate-200 text-slate-700 border-slate-300'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#555555] mt-0.5">
                        Term: {new Date(sub.startDate).toLocaleDateString('en-IN')} – {new Date(sub.endDate).toLocaleDateString('en-IN')}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-bold text-sm text-black">
                        ₹{Number(sub.plan?.price || 0).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 block">
                        TXN: {sub.paymentTransactionId || sub.id.substring(0, 12)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 3: Campus Merchandise Order History */}
          <div className="rounded-2xl bg-white border border-black p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-black" />
                Merchandise Order History ({orders.length})
              </h3>
              <span className="text-xs text-[#555555]">Collect orders from Student Store Desk</span>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-xl border border-black">
                <ShoppingBag className="w-7 h-7 text-[#555555] mx-auto mb-1.5" />
                <p className="text-xs text-[#555555]">No merchandise orders placed yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-3.5 rounded-xl border border-black/15 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:border-black transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-black">
                          Order #{o.orderNumber || o.id.substring(0, 8)}
                        </span>
                        <span className="text-[10px] font-bold text-[#74ad00] bg-white border border-[#74ad00] px-2 py-0.5 rounded-full">
                          {o.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#555555] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-black shrink-0" />
                        <span>Pickup: {o.campusCollectionPoint || 'Student Store Desk'}</span>
                      </div>
                      <div className="font-mono font-bold text-xs text-black">
                        Paid: ₹{Number(o.totalAmount).toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <div className="p-1 bg-white rounded-lg border border-black">
                        <QRCodeSVG
                          value={`MERCH_COLLECTION:${o.orderNumber || o.id}`}
                          size={46}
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
      </div>

      {/* ================= BIG QR CODE MODAL ================= */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-sm bg-white rounded-2xl border border-black/20 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Official Pass</span>
                <h4 className="text-sm font-bold text-black">{selectedTicket.event?.title}</h4>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-1 rounded-full text-black hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border border-black/10 shadow-xs">
              <QRCodeSVG
                value={selectedTicket.qrCodeData || selectedTicket.bookingReference}
                size={200}
                level="H"
                includeMargin
              />
              <span className="font-mono font-bold text-xs text-black mt-2">
                {selectedTicket.bookingReference}
              </span>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <div><strong>Attendee:</strong> {user?.name}</div>
              <div><strong>Venue:</strong> {selectedTicket.event?.venue}</div>
              <div><strong>Seats:</strong> {selectedTicket.quantity}</div>
              <div><strong>Status:</strong> <span className="text-emerald-700 font-bold">{selectedTicket.status}</span></div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => handleDownloadPass(selectedTicket)}
                className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
              <button
                onClick={() => setSelectedTicket(null)}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
