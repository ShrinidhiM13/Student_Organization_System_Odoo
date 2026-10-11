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
  MapPin,
  Users,
  HeartHandshake,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  Package,
  Truck
} from 'lucide-react';

export const MemberDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { setReceiptUploadOpen, setMembershipPlanModalOpen, setStudentVerificationOpen, addToast } = useUIStore();

  const [bookings, setBookings] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [fundraisingCampaigns, setFundraisingCampaigns] = useState<any[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [selectedMerchQr, setSelectedMerchQr] = useState<any | null>(null);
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
      api.get('/fundraising').catch(() => ({ data: { data: [] } })),
    ])
      .then(([bookingsRes, statusRes, memRes, ordersRes, meRes, fundRes]) => {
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
        if (fundRes.data?.data) {
          setFundraisingCampaigns(fundRes.data.data);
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

  const assignedCampaigns = fundraisingCampaigns.filter((c: any) =>
    c.volunteers?.some((v: any) => v.userId === user?.id) || c.headUserId === user?.id
  );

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

      {/* ================= ASSIGNED FUNDRAISING EVENT NOTIFICATION & TEAM SECTION ================= */}
      {assignedCampaigns.length > 0 && (
        <div className="rounded-2xl border-2 border-black bg-gradient-to-r from-amber-50/60 via-white to-sky-50/40 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0 shadow-xs">
                <HeartHandshake className="w-5 h-5 text-yellow-light" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-black">
                    Assigned Fundraising Event & Team
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-black text-white px-2.5 py-0.5 rounded-full font-mono">
                    {assignedCampaigns.length} Active {assignedCampaigns.length === 1 ? 'Drive' : 'Drives'}
                  </span>
                </div>
                <p className="text-xs text-[#555555] mt-0.5">
                  You are officially appointed to this fundraising drive team by the Club President.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-300 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Active Team Member
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {assignedCampaigns.map((camp: any) => {
              const target = Number(camp.targetAmount) || 1;
              const collected = Number(camp.collectedAmount) || 0;
              const percent = Math.min(100, Math.round((collected / target) * 100));
              const teamHead = camp.headUser;
              const teamMembers = (camp.volunteers || []).filter((v: any) => v.user);
              const otherParticipants = teamMembers.filter((v: any) => v.userId !== user?.id);
              const isHead = camp.headUserId === user?.id;

              return (
                <div
                  key={camp.id}
                  className="p-5 rounded-xl border border-black/15 bg-white shadow-xs space-y-4 hover:border-black transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-base font-bold text-black">{camp.title}</h4>
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-black bg-yellow-light text-black">
                          {camp.status || 'ACTIVE'}
                        </span>
                        {isHead && (
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-black text-white">
                            You are Team Head
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#555555] mt-1.5 max-w-2xl leading-relaxed">
                        {camp.description || 'Student artisan exhibition, campus craft stalls, and fundraising initiatives.'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-baseline sm:items-center gap-3 bg-slate-50 border border-black/10 p-3 rounded-xl shrink-0">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#555555] block">
                          Total Fund Collected by Team
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg font-bold font-mono text-emerald-700">
                            ₹{collected.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs font-mono text-[#555555]">
                            / ₹{target.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <div className="text-right pl-3 border-l border-black/10">
                        <span className="text-xs font-mono font-bold text-black block">{percent}%</span>
                        <span className="text-[10px] text-[#777777]">of target</span>
                      </div>
                    </div>
                  </div>

                  {/* Fund Progress Bar */}
                  <div className="space-y-1">
                    <div className="w-full h-2 rounded-full bg-slate-100 border border-black/10 overflow-hidden">
                      <div
                        className="h-full bg-black transition-all duration-500 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-[#555555] font-mono">
                      <span>₹{collected.toLocaleString('en-IN')} raised</span>
                      <span>₹{Math.max(0, target - collected).toLocaleString('en-IN')} remaining</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-black/10">
                    {/* Team Head Card */}
                    <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555] flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-black" />
                          Designated Team Head
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black text-white font-bold">
                          Head Lead
                        </span>
                      </div>
                      {teamHead ? (
                        <div className="flex items-center gap-3 pt-1">
                          <div className="w-9 h-9 rounded-full bg-[#6ca2fc] border border-black flex items-center justify-center font-bold text-xs text-black shrink-0">
                            {teamHead.name?.charAt(0).toUpperCase() || 'H'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-black truncate">{teamHead.name}</p>
                            <p className="text-[11px] text-[#555555] truncate font-mono">{teamHead.email}</p>
                            {teamHead.phone && (
                              <p className="text-[10px] text-[#666666] font-mono flex items-center gap-1 mt-0.5">
                                <Phone className="w-2.5 h-2.5" />
                                {teamHead.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#555555] italic">Executive Council appointed lead</p>
                      )}
                    </div>

                    {/* Fellow Participants / Volunteers Card */}
                    <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-black" />
                          Other Team Participants ({otherParticipants.length})
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 border border-slate-300 text-black font-semibold">
                          Crew Members
                        </span>
                      </div>
                      {otherParticipants.length === 0 ? (
                        <p className="text-xs text-[#555555] italic pt-1">
                          {teamMembers.length > 0 ? 'You are the primary assigned crew member for this drive.' : 'No other participants assigned yet.'}
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                          {otherParticipants.map((part: any, pIdx: number) => (
                            <div
                              key={part.id || pIdx}
                              className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-black/10 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-6 h-6 rounded-full bg-yellow-light/60 border border-black/20 flex items-center justify-center text-[10px] font-bold text-black shrink-0">
                                  {part.user?.name?.charAt(0).toUpperCase() || 'P'}
                                </div>
                                <div className="truncate">
                                  <span className="font-semibold text-black truncate block">
                                    {part.user?.name}
                                  </span>
                                  <span className="text-[10px] text-[#666666] font-mono truncate block">
                                    {part.user?.email}
                                  </span>
                                </div>
                              </div>
                              <span className="text-[10px] font-mono text-[#555555] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded shrink-0 ml-2">
                                {part.roleTitle || 'Crew Volunteer'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
              <div className="p-3 rounded-xl bg-slate-50 border border-black/15 text-xs flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white border border-black/15 flex items-center justify-center shrink-0 shadow-2xs">
                    <FileText className="w-4 h-4 text-black" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-[#555555] block">Attached Credential</span>
                    <span className="text-xs font-semibold text-black truncate block">Verified Student ID</span>
                  </div>
                </div>
                <a
                  href={studentApp.idDocumentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-black hover:text-white text-black border border-black/20 text-[11px] font-bold transition-all flex items-center gap-1 shrink-0 shadow-2xs"
                >
                  <span>View</span>
                  <ExternalLink className="w-3 h-3" />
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-black flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-black" />
                  Merchandise Order History ({orders.length})
                </h3>
                <p className="text-xs text-[#555555] mt-0.5">
                  Detailed purchases, collection QR passes, and delivery fulfillment receipts.
                </p>
              </div>
              <span className="text-xs font-bold text-black bg-slate-100 border border-black/15 px-3 py-1 rounded-full self-start sm:self-auto">
                Desk Collection &amp; Courier
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-xl border border-black space-y-2">
                <ShoppingBag className="w-8 h-8 text-[#555555] mx-auto" />
                <p className="text-xs font-bold text-black">No merchandise purchases yet</p>
                <p className="text-[11px] text-[#555555] max-w-sm mx-auto">
                  Browse official collegiate apparel, artisan crafts, and club merchandise from the store.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => {
                  const isExpanded = expandedOrderId === o.id;
                  const orderItems = o.items || [];
                  const statusColors: Record<string, string> = {
                    PAID: 'bg-blue-100 text-blue-900 border-blue-300',
                    READY_FOR_PICKUP: 'bg-amber-100 text-amber-900 border-amber-300',
                    COLLECTED: 'bg-emerald-100 text-emerald-900 border-emerald-300',
                    PENDING_PAYMENT: 'bg-slate-100 text-slate-800 border-slate-300',
                    CANCELLED: 'bg-rose-100 text-rose-900 border-rose-300',
                  };
                  const statusClass = statusColors[o.status] || 'bg-slate-100 text-black border-black/20';

                  return (
                    <div
                      key={o.id}
                      className="rounded-xl border border-black/20 bg-white overflow-hidden shadow-xs hover:border-black transition-all"
                    >
                      {/* Order Summary Bar */}
                      <div className="p-4 bg-slate-50/80 border-b border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold text-xs text-black">
                              Order #{o.orderNumber || o.id.substring(0, 8)}
                            </span>
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusClass}`}>
                              {(o.status || 'PAID').replace(/_/g, ' ')}
                            </span>
                            <span className="text-[10px] font-mono text-[#666666] bg-white border border-black/10 px-2 py-0.5 rounded-full">
                              {new Date(o.createdAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#555555] flex items-center gap-1.5">
                            {o.deliveryType === 'DELIVERY_ADDRESS' ? (
                              <>
                                <Truck className="w-3.5 h-3.5 text-black shrink-0" />
                                <span>Home Delivery: {o.deliveryAddress || 'Standard Courier Address'}</span>
                              </>
                            ) : (
                              <>
                                <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
                                <span>Desk Pickup: {o.campusCollectionPoint || orderItems[0]?.variant?.product?.campusCollectionPoint || 'Student Store Desk, Central Quadrangle'}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 justify-between sm:justify-end">
                          <div className="text-right">
                            <span className="text-[10px] uppercase font-bold text-[#555555] block">Total Paid</span>
                            <span className="font-mono font-bold text-sm text-black">
                              ₹{Number(o.totalAmount).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <button
                            onClick={() => setExpandedOrderId(isExpanded ? null : o.id)}
                            className="px-3 py-1.5 rounded-lg border border-black/20 bg-white hover:bg-black hover:text-white text-xs font-bold transition-all flex items-center gap-1"
                          >
                            <span>{isExpanded ? 'Hide Details' : 'View Order Details'}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Purchased Items List */}
                      <div className="p-4 space-y-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555] block mb-2">
                            Purchased Items ({orderItems.length})
                          </span>
                          <div className="divide-y divide-black/5 border border-black/10 rounded-xl overflow-hidden bg-white">
                            {orderItems.map((item: any, idx: number) => {
                              const product = item.variant?.product;
                              const variant = item.variant;
                              return (
                                <div key={item.id || idx} className="p-3 flex items-center justify-between gap-3 text-xs">
                                  <div className="flex items-center gap-3 min-w-0">
                                    {product?.imageUrl ? (
                                      <img
                                        src={product.imageUrl}
                                        alt={product?.name}
                                        className="w-12 h-12 rounded-lg object-cover border border-black/10 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-12 h-12 rounded-lg bg-slate-100 border border-black/10 flex items-center justify-center shrink-0">
                                        <Package className="w-5 h-5 text-slate-400" />
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <p className="font-bold text-black truncate">
                                        {product?.name || 'Merchandise Item'}
                                      </p>
                                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                        {variant?.size && (
                                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
                                            Size: {variant.size}
                                          </span>
                                        )}
                                        {variant?.color && (
                                          <span className="text-[10px] text-[#555555]">
                                            Color: {variant.color}
                                          </span>
                                        )}
                                        <span className="text-[10px] font-mono text-[#555555]">
                                          Unit: ₹{Number(item.unitPrice).toLocaleString('en-IN')}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <div className="font-mono text-xs font-bold text-black">
                                      ₹{Number(item.totalPrice || (item.unitPrice * item.quantity)).toLocaleString('en-IN')}
                                    </div>
                                    <span className="text-[10px] font-mono text-[#555555]">
                                      Qty: {item.quantity}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Detailed breakdown & QR card if expanded */}
                        {isExpanded && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-black/10">
                            {/* Financial Breakdown */}
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-black/10 text-xs space-y-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555] block">
                                Payment Breakdown
                              </span>
                              <div className="flex justify-between text-[#555555]">
                                <span>Subtotal</span>
                                <span className="font-mono">₹{Number(o.subtotal || o.totalAmount).toLocaleString('en-IN')}</span>
                              </div>
                              {Number(o.discountAmount) > 0 && (
                                <div className="flex justify-between text-emerald-700 font-semibold">
                                  <span>Member Discount</span>
                                  <span className="font-mono">-₹{Number(o.discountAmount).toLocaleString('en-IN')}</span>
                                </div>
                              )}
                              <div className="flex justify-between font-bold text-black border-t border-black/10 pt-1.5">
                                <span>Final Amount Paid</span>
                                <span className="font-mono text-sm">₹{Number(o.totalAmount).toLocaleString('en-IN')}</span>
                              </div>
                              {o.paymentTransactionId && (
                                <div className="text-[10px] font-mono text-[#777777] pt-1">
                                  Payment TXN: {o.paymentTransactionId}
                                </div>
                              )}
                            </div>

                            {/* Campus Pickup Pass & Validation QR */}
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-black/10 flex items-center justify-between gap-3">
                              <div className="space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555] block">
                                  Collection Verification
                                </span>
                                <p className="text-xs font-bold text-black">Scan at Collection Counter</p>
                                <p className="text-[11px] text-[#555555]">
                                  Show this digital QR pass to volunteer desk staff upon collection.
                                </p>
                                <span className="text-[10px] font-mono text-black font-semibold block pt-1">
                                  REF: {o.orderNumber || o.id}
                                </span>
                              </div>

                              <div
                                onClick={() => setSelectedMerchQr(o)}
                                className="p-1.5 bg-white rounded-xl border border-black shadow-xs cursor-pointer hover:scale-105 transition-transform shrink-0"
                                title="Click to enlarge collection QR"
                              >
                                <QRCodeSVG
                                  value={`MERCH_COLLECTION:${o.orderNumber || o.id}`}
                                  size={70}
                                  level="M"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= MERCH COLLECTION QR MODAL ================= */}
      {selectedMerchQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-sm bg-white rounded-2xl border border-black/20 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Merchandise Collection Pass</span>
                <h4 className="text-sm font-bold text-black">Order #{selectedMerchQr.orderNumber}</h4>
              </div>
              <button
                onClick={() => setSelectedMerchQr(null)}
                className="p-1 rounded-full text-black hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border border-black/10 shadow-xs">
              <QRCodeSVG
                value={`MERCH_COLLECTION:${selectedMerchQr.orderNumber || selectedMerchQr.id}`}
                size={200}
                level="H"
                includeMargin
              />
              <span className="font-mono font-bold text-xs text-black mt-2">
                {selectedMerchQr.orderNumber}
              </span>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <div><strong>Recipient:</strong> {user?.name}</div>
              <div><strong>Pickup Desk:</strong> {selectedMerchQr.campusCollectionPoint || 'Student Store Desk'}</div>
              <div><strong>Items:</strong> {selectedMerchQr.items?.length || 1} items</div>
              <div><strong>Total Paid:</strong> ₹{Number(selectedMerchQr.totalAmount).toLocaleString('en-IN')}</div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setSelectedMerchQr(null)}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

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
