import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { QRCodeSVG } from 'qrcode.react';
import { ShoppingBag, Ticket, MapPin, CheckCircle2, RotateCw } from 'lucide-react';

export const BuyerDashboard: React.FC = () => {
  const { user } = useAuthStore();

  const [bookings, setBookings] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/ticketing/my-bookings').catch(() => ({ data: { data: [] } })),
      api.get('/merchandise/orders/my-orders').catch(() => ({ data: { data: [] } })),
    ])
      .then(([bRes, oRes]) => {
        setBookings(bRes.data.data || []);
        setOrders(oRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <RotateCw className="w-8 h-8 text-campus-blue animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="pb-4 border-b border-campus-border">
        <h1 className="text-xl font-bold text-campus-slate">Buyer Order & Pass Center</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review purchased event tickets, campus collection codes, and Razorpay receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section 1: Event Tickets */}
        <div className="rounded-2xl bg-white border border-campus-border shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Ticket className="w-4 h-4 text-campus-blue" />
              Event Tickets ({bookings.length})
            </h3>
          </div>

          {bookings.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No event tickets purchased yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900">{b.event?.title}</h4>
                    <p className="text-[11px] text-slate-500">Seats: {b.quantity}</p>
                    <span className="font-mono text-xs font-bold text-campus-blue">
                      Pass: {b.bookingReference}
                    </span>
                  </div>
                  <div className="p-1.5 bg-white rounded-lg border border-slate-200">
                    <QRCodeSVG value={b.qrCodeData || b.bookingReference} size={54} level="M" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 2: Merchandise Orders */}
        <div className="rounded-2xl bg-white border border-campus-border shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
              Merchandise Orders ({orders.length})
            </h3>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No merchandise orders yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        Order #{o.orderNumber || o.id.substring(0, 8)}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                        {o.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      Pickup: {o.campusCollectionPoint}
                    </div>
                    <div className="font-mono font-bold text-xs text-slate-900">
                      Total: ₹{Number(o.totalAmount).toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div className="p-1.5 bg-white rounded-lg border border-slate-200">
                    <QRCodeSVG
                      value={`MERCH_COLLECTION:${o.orderNumber || o.id}`}
                      size={54}
                      level="M"
                    />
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
