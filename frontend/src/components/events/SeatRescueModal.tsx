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

      if (razorpayOrder && (window as any).Razorpay && (event.price > 0)) {
        const rzp = new (window as any).Razorpay({
          key: import.meta.env.VITE_RAZORPAY_KEY_ID || (window as any).__RAZORPAY_KEY_ID || 'rzp_test_Tm6wMbn82yxL2r',
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: 'Skyline Student Organization',
          description: `Ticket Booking for ${event.title}`,
          order_id: razorpayOrder.id,
          handler: async (response: any) => {
            try {
              const verifyRes = await api.post('/ticketing/verify-payment', {
                bookingId: booking.id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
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
                title: 'Payment Verification Failed',
                message: err.response?.data?.message || 'Payment signature could not be verified',
              });
            }
          },
          prefill: {
            name: user?.name,
            email: user?.email,
          },
          theme: { color: '#6ca2fc' },
        });
        rzp.open();
      } else {
        const verifyRes = await api.post('/ticketing/verify-payment', {
          bookingId: booking.id,
          razorpayPaymentId: 'pay_' + Date.now(),
          razorpayOrderId: razorpayOrder?.id || 'order_free',
          razorpaySignature: 'sig_verified',
        });

        setConfirmedBooking(verifyRes.data.data);
        addToast({
          type: 'success',
          title: 'Booking Confirmed!',
          message: `Your QR ticket for ${event.title} is ready.`,
        });
      }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="relative w-full max-w-lg bg-white rounded-xl border border-black overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-black bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#6ca2fc] text-black border border-black flex items-center justify-center font-bold">
              <Ticket className="w-4 h-4 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black line-clamp-1">{event.title}</h3>
              <p className="text-xs text-[#555555]">
                {isSoldOut ? 'Seat Rescue Waitlist Queue' : 'Select Ticket Tier & Checkout'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-black hover:bg-black hover:text-white border border-black transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* ================= SUCCESS TICKET VIEW ================= */}
          {confirmedBooking ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#74ad00]/20 border border-black text-black mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-[#74ad00]" />
              </div>
              <h4 className="text-base font-bold text-black">Ticket Confirmed & Issued!</h4>
              <p className="text-xs text-[#555555]">
                Present this QR pass at the entrance desk for digital attendance validation.
              </p>

              {/* Digital QR Ticket Pass Card */}
              <div className="p-5 rounded-xl border border-black bg-white space-y-4">
                <div className="flex items-center justify-between border-b border-black pb-3">
                  <div className="text-left">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555]">Attendee</span>
                    <p className="text-xs font-bold text-black">{user?.name}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#555555]">Pass Code</span>
                    <p className="text-xs font-mono font-bold text-black">
                      {confirmedBooking.bookingReference}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center p-3 bg-white rounded-lg border border-black">
                  <QRCodeSVG
                    value={confirmedBooking.qrCodeData || confirmedBooking.bookingReference}
                    size={160}
                    level="H"
                  />
                </div>

                <div className="text-xs text-[#555555] flex items-center justify-between pt-1">
                  <span>Seats: {quantity}</span>
                  <span className="font-mono font-bold text-black">Paid: ₹{totalPrice}</span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black font-bold text-xs border border-black transition-all"
              >
                Done & View in Dashboard
              </button>
            </div>
          ) : waitlistResult ? (
            /* ================= WAITLIST CONFIRMATION VIEW ================= */
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#ffc60a]/20 border border-black text-black mx-auto flex items-center justify-center">
                <Clock className="w-7 h-7 text-black" />
              </div>
              <h4 className="text-base font-bold text-black">You Are on the Waitlist!</h4>
              <p className="text-xs text-[#555555]">
                Position #{waitlistResult.position} in the First-Come, First-Served queue.
              </p>

              <div className="p-4 rounded-xl bg-slate-50 border border-black text-left text-xs text-black space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-black" />
                  Seat Rescue Mechanism Active
                </div>
                <p className="text-[11px] leading-relaxed text-[#555555]">
                  If any registered attendee cancels their reservation, this slot will automatically be
                  held for you with a <strong>15-minute booking window</strong>. An email notification will be dispatched to your registered address.
                </p>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-full bg-black hover:bg-[#6ca2fc] hover:text-black text-white text-xs font-bold border border-black transition-all"
              >
                Close
              </button>
            </div>
          ) : (
            /* ================= STANDARD BOOKING / WAITLIST FORM ================= */
            <>
              {/* Event Summary Pill */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-black text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#555555]">Venue</span>
                  <p className="font-semibold text-black">{displayVenue}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-[#555555]">Available</span>
                  <p className="font-mono font-bold text-black">
                    {event.availableSeats} / {event.totalCapacity}
                  </p>
                </div>
              </div>

              {isSoldOut ? (
                /* Sold Out / Waitlist Banner */
                <div className="p-4 rounded-xl bg-slate-50 border border-black space-y-2">
                  <div className="flex items-center gap-2 text-black font-bold text-xs">
                    <AlertTriangle className="w-4 h-4 text-[#ee5782]" />
                    All standard seats are fully booked
                  </div>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    You can join the official <strong>Seat Rescue Waitlist</strong> (capped at 20% total capacity).
                    If any existing attendee cancels, the seat will be re-allotted to the waitlist queue in order of registration.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={handleJoinWaitlist}
                      disabled={loading}
                      className="w-full py-2.5 rounded-full bg-[#ffc60a] hover:bg-black hover:text-white text-black font-bold text-xs border border-black transition-all flex items-center justify-center gap-2"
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
                    <label className="block text-xs font-bold uppercase tracking-wider text-black">
                      Select Ticket Tier:
                    </label>

                    {/* Member Tier */}
                    <div
                      onClick={() => setTicketTier('MEMBER')}
                      className={`p-3.5 rounded-xl border border-black cursor-pointer transition-all ${
                        ticketTier === 'MEMBER'
                          ? 'bg-slate-50 ring-2 ring-black'
                          : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-black" />
                          <span className="text-xs font-bold text-black">Skyline Member Pass</span>
                          <span className="text-[10px] bg-[#74ad00] text-black border border-black px-2 py-0.2 rounded-full font-bold">
                            SAVE 20%
                          </span>
                        </div>
                        <span className="text-sm font-mono font-bold text-black">
                          ₹{Number(event.memberTicketPrice).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#555555] mt-1">
                        {isMember
                          ? 'Member privilege applied. Includes express check-in and delegate kit.'
                          : 'Requires verified student membership. General rate applies if unverified.'}
                      </p>
                    </div>

                    {/* General Tier */}
                    <div
                      onClick={() => setTicketTier('GENERAL')}
                      className={`p-3.5 rounded-xl border border-black cursor-pointer transition-all ${
                        ticketTier === 'GENERAL'
                          ? 'bg-slate-50 ring-2 ring-black'
                          : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Ticket className="w-4 h-4 text-black" />
                          <span className="text-xs font-bold text-black">General Delegate</span>
                        </div>
                        <span className="text-sm font-mono font-bold text-black">
                          ₹{Number(event.ticketPrice).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#555555] mt-1">
                        Open for all university students, non-members, and campus guests.
                      </p>
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-bold text-black">Ticket Quantity:</span>
                    <div className="flex items-center gap-3 border border-black rounded-full px-2 py-1 bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-7 h-7 rounded-full bg-slate-100 hover:bg-black hover:text-white text-black font-bold text-xs flex items-center justify-center transition-all"
                      >
                        -
                      </button>
                      <span className="font-mono font-bold text-sm w-4 text-center text-black">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.min(5, quantity + 1))}
                        className="w-7 h-7 rounded-full bg-slate-100 hover:bg-black hover:text-white text-black font-bold text-xs flex items-center justify-center transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Pricing Total Breakdown */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-black space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#555555]">
                      <span>Base Pass (x{quantity})</span>
                      <span className="font-mono text-black">₹{unitPrice * quantity}</span>
                    </div>
                    <div className="flex justify-between text-[#555555]">
                      <span>Gateway & Convenience Fee</span>
                      <span className="font-mono text-black font-semibold">₹0 (Free)</span>
                    </div>
                    <div className="border-t border-black pt-2 flex justify-between font-bold text-sm text-black">
                      <span>Total Due</span>
                      <span className="font-mono text-black">₹{totalPrice.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Checkout CTA */}
                  <button
                    onClick={handleBooking}
                    disabled={loading}
                    className="w-full py-3 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black text-xs font-bold border border-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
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
