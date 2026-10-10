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
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-black" />
            <h1 className="text-xl font-bold text-black">Collegiate Member Portal</h1>
            <span className="text-[10px] font-bold uppercase bg-[#74ad00]/20 text-black border border-black px-2.5 py-0.5 rounded-full">
              Active Member Pass
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Welcome back, {user?.name}. Your membership grants 20% off all event passes, voting rights, and expense reimbursements.
          </p>
        </div>

        <button
          onClick={() => setReceiptUploadOpen(true)}
          className="self-start sm:self-auto py-2 px-4 rounded-full bg-[#74ad00] hover:bg-black hover:text-white text-black border border-black text-xs font-bold transition-all flex items-center gap-1.5"
        >
          <Receipt className="w-4 h-4" />
          Submit Expense Claim (Receipt-to-Books)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Digital Membership Pass Card (High-Contrast Clean Uniqorn Card) */}
        <div className="rounded-xl bg-white border border-black text-black p-6 flex flex-col justify-between">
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
              <div className="w-14 h-14 rounded-full bg-[#6ca2fc] border border-black flex items-center justify-center text-lg font-bold text-black">
                {user?.name?.charAt(0).toUpperCase() || 'M'}
              </div>
              <div>
                <h3 className="font-bold text-base leading-tight text-black">{user?.name}</h3>
                <p className="text-xs text-[#555555]">{user?.email}</p>
                <p className="text-[11px] font-mono text-black font-semibold mt-1">
                  SRN: {user?.studentIdNumber || '2022BCSE1049'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-black text-xs space-y-1">
              <div className="text-[11px] text-black">
                <strong>Campus:</strong> {user?.collegeName || 'Skyline Institute of Technology'}
              </div>
              <div className="text-[11px] text-black">
                <strong>Department:</strong> {user?.department || 'Computer Science & Engineering'}
              </div>
            </div>
          </div>

          {/* Membership QR */}
          <div className="pt-6 border-t border-black flex items-center justify-between">
            <div className="p-2 bg-white rounded-lg border border-black">
              <QRCodeSVG value={`MEMBER_VERIFIED:${user?.id || 'ID'}:${user?.studentIdNumber || user?.email || 'MEMBER'}`} size={64} level="M" />
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#555555] block uppercase font-medium">Status</span>
              <span className="text-xs font-bold text-[#74ad00] flex items-center gap-1 justify-end">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified & Valid
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: My Tickets & Bookings */}
        <div className="lg:col-span-2 rounded-xl bg-white border border-black p-6 space-y-4">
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
    </div>
  );
};
