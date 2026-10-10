import React, { useState } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Ticket,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  RotateCw,
  Users,
  Award,
  AlertTriangle,
  Download,
  CreditCard
} from 'lucide-react';

export const SeatRescueModal: React.FC = () => {
  const { selectedEventForTickets, setSelectedEventForTickets, addToast } = useUIStore();
  const { user } = useAuthStore();

  const [quantity, setQuantity] = useState(1);
  const [ticketTier, setTicketTier] = useState<'MEMBER' | 'GENERAL'>('GENERAL');
  const [loading, setLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any | null>(null);
  const [waitlistResult, setWaitlistResult] = useState<any | null>(null);

  if (!selectedEventForTickets) return null;

  const event = selectedEventForTickets;
  const isSoldOut = event.availableSeats <= 0;
  const isMember = user?.role === 'MEMBER' || user?.isStudentVerified;

  const generalPrice = Number(event.ticketPrice) || 0;
  const memberPrice = Number(event.memberTicketPrice) || Math.round(generalPrice * 0.8);
  const unitPrice = ticketTier === 'MEMBER' && isMember ? memberPrice : generalPrice;
  const displayVenue = event.venue || event.location || 'Campus Auditorium';

  const totalPrice = unitPrice * quantity;

  // Handle Book Ticket
  const handleBooking = async () => {
    setLoading(true);
    try {
      // 1. Create booking / order
      const res = await api.post('/ticketing/book', {
        eventId: event.id,
        quantity,
        isMemberPass: ticketTier === 'MEMBER' && isMember,
      });

      const { booking, razorpayOrder } = res.data.data;

      // 2. Simulated payment verification callback (or direct capture)
      const verifyRes = await api.post('/ticketing/verify-payment', {
        bookingId: booking.id,
        razorpayPaymentId: 'pay_sim_' + Math.random().toString(36).substring(2, 10),
        razorpayOrderId: razorpayOrder.id,
        razorpaySignature: 'sig_sim_valid',
      });

      setConfirmedBooking(verifyRes.data.data);
      addToast({
        type: 'success',
        title: 'Booking Confirmed!',
        message: `Your QR ticket for ${event.title} is ready.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Booking Failed',
        message: err.response?.data?.message || 'Could not complete ticket booking',
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle Seat Rescue Waitlist Join
  const handleJoinWaitlist = async () => {
    setLoading(true);
    try {
      const res = await api.post('/ticketing/waitlist/join', {
        eventId: event.id,
      });

      setWaitlistResult(res.data.data);
      addToast({
        type: 'success',
        title: 'Seat Rescue Waitlist Joined',
        message: `You are in queue position #${res.data.data.position}.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Waitlist Full',
        message: err.response?.data?.message || 'Waitlist capacity (20%) reached',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedEventForTickets(null);
    setConfirmedBooking(null);
    setWaitlistResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-campus-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-campus-border bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-campus-blue text-white flex items-center justify-center shadow-sm">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-campus-slate line-clamp-1">{event.title}</h3>
              <p className="text-xs text-slate-500">
                {isSoldOut ? 'Seat Rescue Waitlist Queue' : 'Select Ticket Tier & Checkout'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* ================= SUCCESS TICKET VIEW ================= */}
          {confirmedBooking ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Ticket Confirmed & Issued!</h4>
              <p className="text-xs text-slate-500">
                Present this QR pass at the entrance desk for digital attendance validation.
              </p>

              {/* Digital QR Ticket Pass Card */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="text-left">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Attendee</span>
                    <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pass Code</span>
                    <p className="text-xs font-mono font-bold text-campus-blue">
                      {confirmedBooking.bookingReference}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center p-3 bg-white rounded-xl shadow-sm border border-slate-200">
                  <QRCodeSVG
                    value={confirmedBooking.qrCodeData || confirmedBooking.bookingReference}
                    size={160}
                    level="H"
                  />
                </div>

                <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
                  <span>Seats: {quantity}</span>
                  <span className="font-mono font-bold text-slate-900">Paid: ₹{totalPrice}</span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white text-xs font-bold transition-colors"
              >
                Done & View in Dashboard
              </button>
            </div>
          ) : waitlistResult ? (
            /* ================= WAITLIST CONFIRMATION VIEW ================= */
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
                <Clock className="w-7 h-7 animate-pulse" />
              </div>
              <h4 className="text-base font-bold text-slate-900">You Are on the Waitlist!</h4>
              <p className="text-xs text-slate-500">
                Position #{waitlistResult.position} in the First-Come, First-Served queue.
              </p>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-900 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  Seat Rescue Mechanism Active
                </div>
                <p className="text-[11px] leading-relaxed">
                  If any registered attendee cancels their reservation, this slot will automatically be
                  held for you with a <strong>15-minute booking window</strong>. An email notification will be dispatched to your registered address.
                </p>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          ) : (
            /* ================= STANDARD BOOKING / WAITLIST FORM ================= */
            <>
              {/* Event Summary Pill */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Venue</span>
                  <p className="font-semibold text-slate-800">{displayVenue}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Available</span>
                  <p className="font-mono font-bold text-slate-800">
                    {event.availableSeats} / {event.totalCapacity}
                  </p>
                </div>
              </div>

              {isSoldOut ? (
                /* Sold Out / Waitlist Banner */
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                  <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    All standard seats are fully booked
                  </div>
                  <p className="text-[11px] text-rose-700 leading-relaxed">
                    You can join the official <strong>Seat Rescue Waitlist</strong> (capped at 20% total capacity).
                    If any existing attendee cancels, the seat will be re-allotted to the waitlist queue in order of registration.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={handleJoinWaitlist}
                      disabled={loading}
                      className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2"
                    >
                      {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
                      Join Seat Rescue Waitlist (FCFS)
                    </button>
                  </div>
                </div>
              ) : (
                /* Available Seats: Tier Selection */
                <>
                  <div className="space-y-2.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Select Ticket Tier:
                    </label>

                    {/* Member Tier */}
                    <div
                      onClick={() => setTicketTier('MEMBER')}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        ticketTier === 'MEMBER'
                          ? 'border-campus-blue bg-blue-50/50 ring-1 ring-campus-blue'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-campus-blue" />
                          <span className="text-xs font-bold text-slate-900">Skyline Member Pass</span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                            SAVE 20%
                          </span>
                        </div>
                        <span className="text-sm font-mono font-bold text-campus-blue">
                          ₹{Number(event.memberTicketPrice).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {isMember
                          ? 'Member privilege applied. Includes express check-in and delegate kit.'
                          : 'Requires verified student membership. General rate applies if unverified.'}
                      </p>
                    </div>

                    {/* General Tier */}
                    <div
                      onClick={() => setTicketTier('GENERAL')}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        ticketTier === 'GENERAL'
                          ? 'border-campus-blue bg-blue-50/50 ring-1 ring-campus-blue'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Ticket className="w-4 h-4 text-slate-500" />
                          <span className="text-xs font-bold text-slate-900">General Delegate</span>
                        </div>
                        <span className="text-sm font-mono font-bold text-slate-900">
                          ₹{Number(event.ticketPrice).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Open for all university students, non-members, and campus guests.
                      </p>
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-bold text-slate-700">Ticket Quantity:</span>
                    <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-2 py-1 bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="font-mono font-bold text-sm w-4 text-center">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.min(5, quantity + 1))}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Pricing Total Breakdown */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Base Pass (x{quantity})</span>
                      <span className="font-mono">₹{unitPrice * quantity}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Gateway & Convenience Fee</span>
                      <span className="font-mono text-emerald-600 font-semibold">₹0 (Free)</span>
                    </div>
                    <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-sm text-slate-900">
                      <span>Total Due</span>
                      <span className="font-mono text-campus-blue">₹{totalPrice.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Checkout CTA */}
                  <button
                    onClick={handleBooking}
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white text-xs font-bold shadow-md shadow-campus-blue/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <RotateCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CreditCard className="w-4 h-4" />
                    )}
                    Pay ₹{totalPrice} with Razorpay & Get Instant Pass
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
