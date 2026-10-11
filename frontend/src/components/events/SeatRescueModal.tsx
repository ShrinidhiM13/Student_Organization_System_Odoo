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

  const isMember = !!(
    user?.role === 'MEMBER' ||
    user?.isStudentVerified ||
    user?.membershipStatus === 'ACTIVE' ||
    user?.studentApplication?.status === 'APPROVED'
  );

  const [quantity, setQuantity] = useState(1);
  const [ticketTier, setTicketTier] = useState<'MEMBER' | 'GENERAL'>(isMember ? 'MEMBER' : 'GENERAL');
  const [loading, setLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any | null>(null);
  const [waitlistResult, setWaitlistResult] = useState<any | null>(null);

  if (!selectedEventForTickets) return null;

  const event = selectedEventForTickets;
  const isSoldOut = event.availableSeats <= 0;

  const generalPrice = Number(event.ticketPrice ?? (event as any).price) || 0;
  const memberPrice = Number(event.memberTicketPrice) || Math.round(generalPrice * 0.8);
  const unitPrice = isMember ? memberPrice : generalPrice;
  const displayVenue = event.venue || event.location || 'Campus Auditorium';

  const totalPrice = unitPrice * quantity;

  // Handle Book Ticket
  const handleBooking = async () => {
    setLoading(true);
    try {
      const isMemberPass = ticketTier === 'MEMBER' && isMember;
      const res = await api.post('/ticketing/book', {
        eventId: event.id,
        quantity,
        isMemberPass,
        attendeeName: user?.name,
        attendeeEmail: user?.email,
      });

      const data = res.data.data;
      const booking = data.booking || data;
      const orderId = data.orderId || data.razorpayOrder?.id;

      if (data.requiresPayment && orderId && (window as any).Razorpay && unitPrice > 0) {
        const rzp = new (window as any).Razorpay({
          key: data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || (window as any).__RAZORPAY_KEY_ID || 'rzp_test_Tm6wMbn82yxL2r',
          amount: data.amount || (totalPrice * 100),
          currency: data.currency || 'INR',
          name: 'Skyline Student Organization',
          description: `Ticket Booking for ${event.title}`,
          order_id: orderId,
          handler: async (response: any) => {
            try {
              const verifyRes = await api.post('/ticketing/verify-payment', {
                bookingId: booking.id || data.bookingId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
                attendeeName: user?.name,
                attendeeEmail: user?.email,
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
        setConfirmedBooking(booking);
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

  const handleDownloadTicket = () => {
    if (!confirmedBooking) return;
    const ticketRef = confirmedBooking.bookingReference || 'SKYLINE-PASS';
    const qrData = confirmedBooking.qrCodeData || confirmedBooking.bookingReference;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Skyline Pass - ${event.title}</title>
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
            <div class="title">${event.title}</div>
            <div class="details">
              <strong>Attendee:</strong> ${user?.name || 'Student'}<br/>
              <strong>Venue:</strong> ${displayVenue}<br/>
              <strong>Seats:</strong> ${quantity}<br/>
              <strong>Total Paid:</strong> ₹${totalPrice}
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
              <div className="p-5 rounded-2xl border border-black/15 bg-white space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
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

                <div className="flex flex-col items-center justify-center p-5 bg-white rounded-xl border border-black/10 shadow-xs">
                  <QRCodeSVG
                    value={confirmedBooking.qrCodeData || confirmedBooking.bookingReference}
                    size={200}
                    level="H"
                    includeMargin
                  />
                  <span className="text-[11px] font-mono text-slate-500 font-semibold mt-2">
                    {confirmedBooking.bookingReference}
                  </span>
                </div>

                <div className="text-xs text-[#555555] flex items-center justify-between pt-1 border-t border-black/10">
                  <span>Seats: {quantity}</span>
                  <span className="font-mono font-bold text-black">Paid: ₹{totalPrice}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleDownloadTicket}
                  className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Pass</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-all"
                >
                  Done
                </button>
              </div>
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
                      {isMember ? 'Ticket Tier (Member Exclusive Rate):' : 'Select Ticket Tier:'}
                    </label>

                    {isMember ? (
                      /* If user is member, show discounted price only, do not show general price */
                      <div className="p-3.5 rounded-xl border border-black bg-slate-50 ring-2 ring-black">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-black" />
                            <span className="text-xs font-bold text-black">Skyline Member Pass</span>
                            <span className="text-[10px] bg-[#74ad00] text-black border border-black px-2 py-0.2 rounded-full font-bold">
                              MEMBER RATE
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-mono font-bold text-black">
                              {memberPrice === 0 ? 'Free' : `₹${memberPrice.toLocaleString('en-IN')}`}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-[#555555] mt-1">
                          Active member privilege applied. Digital pass includes express admission.
                        </p>
                      </div>
                    ) : (
                      /* Non-member: disable discount, show only general tier */
                      <>
                        <div
                          className="p-3.5 rounded-xl border border-black/20 bg-slate-50 opacity-60 cursor-not-allowed"
                          title="Member discount disabled for non-members"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Award className="w-4 h-4 text-[#888888]" />
                              <span className="text-xs font-bold text-[#666666]">Skyline Member Pass</span>
                              <span className="text-[10px] bg-slate-200 text-[#666666] border border-slate-300 px-2 py-0.2 rounded-full font-bold">
                                MEMBERS ONLY
                              </span>
                            </div>
                            <span className="text-xs text-[#888888] font-semibold">
                              Discount Disabled
                            </span>
                          </div>
                          <p className="text-[11px] text-[#888888] mt-1">
                            Member discounts are restricted to verified students with active organization membership.
                          </p>
                        </div>

                        <div className="p-3.5 rounded-xl border border-black bg-slate-50 ring-2 ring-black">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Ticket className="w-4 h-4 text-black" />
                              <span className="text-xs font-bold text-black">General Delegate Pass</span>
                            </div>
                            <span className="text-sm font-mono font-bold text-black">
                              {generalPrice === 0 ? 'Free' : `₹${generalPrice.toLocaleString('en-IN')}`}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#555555] mt-1">
                            Standard admission for campus guests, visitors, and non-members.
                          </p>
                        </div>
                      </>
                    )}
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
