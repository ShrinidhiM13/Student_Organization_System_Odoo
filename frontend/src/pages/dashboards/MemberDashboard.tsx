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
  ExternalLink
} from 'lucide-react';

export const MemberDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { setReceiptUploadOpen, addToast } = useUIStore();

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/ticketing/my-bookings')
      .then((res) => setBookings(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-campus-border gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-campus-blue" />
            <h1 className="text-xl font-bold text-campus-slate">Collegiate Member Portal</h1>
            <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
              Active Member Pass
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Welcome back, {user?.name}. Your membership grants 20% off all event passes, voting rights, and expense reimbursements.
          </p>
        </div>

        <button
          onClick={() => setReceiptUploadOpen(true)}
          className="self-start sm:self-auto py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm shadow-emerald-600/20 flex items-center gap-1.5"
        >
          <Receipt className="w-4 h-4" />
          Submit Expense Claim (Receipt-to-Books)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Digital Membership Pass Card */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-campus-blue/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                <span className="font-bold text-sm tracking-wide">SKYLINE STUDENT PASS</span>
              </div>
              <span className="text-[10px] font-mono uppercase bg-white/10 px-2 py-0.5 rounded">
                TERM 2025-26
              </span>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-cyan-400/50 flex items-center justify-center text-lg font-bold">
                {user?.name?.charAt(0).toUpperCase() || 'M'}
              </div>
              <div>
                <h3 className="font-bold text-base leading-tight">{user?.name}</h3>
                <p className="text-xs text-slate-400">{user?.email}</p>
                <p className="text-[11px] font-mono text-cyan-300 mt-1">
                  SRN: {user?.studentIdNumber || '2022BCSE1049'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1">
              <div className="text-[11px] text-slate-300">
                <strong>Campus:</strong> {user?.collegeName || 'Skyline Institute of Technology'}
              </div>
              <div className="text-[11px] text-slate-300">
                <strong>Department:</strong> {user?.department || 'Computer Science & Engineering'}
              </div>
            </div>
          </div>

          {/* Membership QR */}
          <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between">
            <div className="p-2 bg-white rounded-lg shadow-inner">
              <QRCodeSVG value={`MEMBER_VERIFIED:${user?.id || 'ID'}:${user?.studentIdNumber || user?.email || 'MEMBER'}`} size={64} level="M" />
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Status</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 justify-end">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified & Valid
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: My Tickets & Bookings */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-campus-border shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Ticket className="w-4 h-4 text-campus-blue" />
              My Registered Event Tickets ({bookings.length})
            </h3>
            <span className="text-xs text-slate-400">Present digital QR pass at registration desk</span>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center">
              <RotateCw className="w-6 h-6 text-campus-blue animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
              <Ticket className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">You haven't booked any event tickets yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-campus-blue bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {booking.event?.category || 'Conference'}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{booking.event?.title}</h4>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Venue: {booking.event?.venue}</span>
                      <span>•</span>
                      <span>Seats: {booking.quantity}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-auto">
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Pass Code</span>
                      <p className="text-xs font-mono font-bold text-campus-blue">
                        {booking.bookingReference}
                      </p>
                      <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-semibold">
                        {booking.status}
                      </span>
                    </div>

                    <div className="p-1.5 bg-white rounded-lg border border-slate-200">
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
    </div>
  );
};
