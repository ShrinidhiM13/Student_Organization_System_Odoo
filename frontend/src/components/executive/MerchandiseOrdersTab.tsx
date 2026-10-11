import React, { useState, useMemo } from 'react';
import { ShoppingBag, RotateCw, Search, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';
import { useMerchandiseOrdersQuery, useInvalidateExecutiveQueries } from '../../queries/executiveQueries';

export const MerchandiseOrdersTab: React.FC = () => {
  const { addToast } = useUIStore();
  const invalidate = useInvalidateExecutiveQueries();

  const { data: ordersList = [], isLoading, isFetching, refetch } = useMerchandiseOrdersQuery();

  const [ordersFilter, setOrdersFilter] = useState('ALL');
  const [ordersSearch, setOrdersSearch] = useState('');
  const [orderUpdatingId, setOrderUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    return ordersList.filter((ord: any) => {
      const matchesFilter = ordersFilter === 'ALL' || ord.status === ordersFilter;
      const q = ordersSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (ord.orderNumber || '').toLowerCase().includes(q) ||
        (ord.user?.name || '').toLowerCase().includes(q) ||
        (ord.user?.email || '').toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [ordersList, ordersFilter, ordersSearch]);

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string) => {
    setOrderUpdatingId(orderId);
    try {
      await api.patch(`/merchandise/orders/${orderId}/status`, { status: nextStatus });
      addToast({
        type: 'success',
        title: 'Order Status Updated',
        message: `Order status updated to ${nextStatus.replace(/_/g, ' ')}.`,
      });
      invalidate.invalidateMerchandiseOrders();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.response?.data?.message || 'Could not update order status.',
      });
    } finally {
      setOrderUpdatingId(null);
    }
  };

  const statusColors: Record<string, string> = {
    PAID: 'bg-blue-100 text-blue-900 border-blue-300',
    READY_FOR_PICKUP: 'bg-amber-100 text-amber-900 border-amber-300',
    COLLECTED: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    PENDING_PAYMENT: 'bg-slate-100 text-slate-800 border-slate-300',
    CANCELLED: 'bg-rose-100 text-rose-900 border-rose-300',
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-black space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-black" />
            <h3 className="text-base font-bold text-black">
              Merchandise Orders &amp; Fulfillment Center
            </h3>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
              {ordersList.length} Total
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-0.5">
            Inspect campus merchandise purchases, manage delivery &amp; pickup queues, and update fulfillment statuses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="py-1.5 px-3 rounded-full border border-black/20 bg-white hover:bg-black/5 text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-black/10">
        {/* Status Pills */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: 'All Orders' },
            { id: 'PAID', label: 'Paid' },
            { id: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
            { id: 'COLLECTED', label: 'Collected / Delivered' },
            { id: 'PENDING_PAYMENT', label: 'Pending Payment' },
            { id: 'CANCELLED', label: 'Cancelled' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setOrdersFilter(f.id)}
              className={`px-3 py-1 text-xs font-medium rounded-full border transition-all ${
                ordersFilter === f.id
                  ? 'bg-black text-white border-black font-bold'
                  : 'bg-white text-black border-black/20 hover:border-black'
              }`}
            >
              {f.label}
              {f.id !== 'ALL' && (
                <span className="ml-1.5 text-[10px] opacity-70">
                  ({ordersList.filter((o: any) => o.status === f.id).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
          <input
            type="text"
            placeholder="Search order #, customer, email..."
            value={ordersSearch}
            onChange={(e) => setOrdersSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-black/20 focus:border-black focus:outline-none"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
            <tr>
              <th className="px-3 py-2.5">Order Ref</th>
              <th className="px-3 py-2.5">Customer</th>
              <th className="px-3 py-2.5">Items Purchased</th>
              <th className="px-3 py-2.5">Amount</th>
              <th className="px-3 py-2.5">Fulfillment Type</th>
              <th className="px-3 py-2.5">Current Status</th>
              <th className="px-3 py-2.5 text-right">Process &amp; Fulfill</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-[#555555] text-xs">
                  Loading merchandise orders...
                </td>
              </tr>
            ) : filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-[#555555] text-xs">
                  No merchandise orders matching criteria.
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord: any) => (
                <tr key={ord.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-3">
                    <span className="font-mono font-bold text-black block">{ord.orderNumber}</span>
                    <span className="text-[10px] text-[#777777] font-mono">
                      {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-semibold text-black block">{ord.user?.name || 'Customer'}</span>
                    <span className="text-[11px] text-[#555555] font-mono">{ord.user?.email || '—'}</span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="space-y-1 max-w-xs">
                      {(ord.items || []).map((item: any, idx: number) => (
                        <div key={idx} className="text-[11px] text-black">
                          <span className="font-medium">
                            {item.variant?.product?.name || 'Merchandise Item'}
                          </span>
                          {item.variant?.size && (
                            <span className="ml-1 text-[10px] font-mono px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded">
                              Size: {item.variant.size}
                            </span>
                          )}
                          <span className="ml-1 text-[10px] font-mono text-[#555555]">
                            × {item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono font-bold text-black">
                    ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                    {ord.discountAmount > 0 && (
                      <span className="block text-[10px] text-emerald-700 font-sans">
                        (Saved ₹{Number(ord.discountAmount).toLocaleString('en-IN')})
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-[11px] font-medium text-black block">
                      {ord.deliveryType === 'CAMPUS_PICKUP' ? 'Campus SAC Desk Pickup' : 'Campus Delivery'}
                    </span>
                    {ord.deliveryAddress && (
                      <span className="text-[10px] text-[#555555] block truncate max-w-[140px]" title={ord.deliveryAddress}>
                        {ord.deliveryAddress}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border ${
                        statusColors[ord.status] || 'bg-slate-100 text-black border-slate-300'
                      }`}
                    >
                      {ord.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {ord.status === 'PAID' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, 'READY_FOR_PICKUP')}
                          disabled={orderUpdatingId === ord.id}
                          className="px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-bold transition-all shadow-2xs"
                        >
                          Mark Ready
                        </button>
                      )}
                      {ord.status === 'READY_FOR_PICKUP' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, 'COLLECTED')}
                          disabled={orderUpdatingId === ord.id}
                          className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-all shadow-2xs"
                        >
                          Mark Collected
                        </button>
                      )}
                      {ord.status !== 'COLLECTED' && ord.status !== 'CANCELLED' && (
                        <button
                          onClick={() => {
                            if (window.confirm(`Cancel order ${ord.orderNumber}?`)) {
                              handleUpdateOrderStatus(ord.id, 'CANCELLED');
                            }
                          }}
                          disabled={orderUpdatingId === ord.id}
                          className="px-2 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-semibold transition-all"
                        >
                          Cancel
                        </button>
                      )}
                      {ord.status === 'PENDING_PAYMENT' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, 'PAID')}
                          disabled={orderUpdatingId === ord.id}
                          className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-300 text-[11px] font-bold transition-all shadow-2xs"
                        >
                          Mark Paid
                        </button>
                      )}
                      {ord.status === 'COLLECTED' && (
                        <span className="text-[11px] text-emerald-800 font-semibold flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Fulfilled
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
