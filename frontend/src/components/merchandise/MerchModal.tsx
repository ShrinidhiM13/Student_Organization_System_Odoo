import React, { useState } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  ShoppingBag,
  MapPin,
  CheckCircle2,
  RotateCw,
  CreditCard,
  PackageCheck
} from 'lucide-react';

export const MerchModal: React.FC = () => {
  const { selectedMerchItem, setSelectedMerchItem, addToast } = useUIStore();
  const { user } = useAuthStore();

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  if (!selectedMerchItem) return null;
  const item = selectedMerchItem;
  const getStock = (v: any) => v?.stockQuantity ?? v?.stock ?? 0;
  const collectionPoint = item.campusCollectionPoint || 'SAC Student Store Desk';

  const activeVariant =
    item.variants?.find((v: any) => v.id === selectedVariantId) ||
    item.variants?.find((v: any) => getStock(v) > 0) ||
    item.variants?.[0];

  const currentVariantId = selectedVariantId || activeVariant?.id;
  const unitPrice = Number(item.basePrice);
  const totalPrice = unitPrice * quantity;

  const handleCheckout = async () => {
    if (!currentVariantId) {
      addToast({ type: 'warning', title: 'Select a size', message: 'Please pick a size variant' });
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/merchandise/orders', {
        items: [
          {
            variantId: currentVariantId,
            quantity,
          },
        ],
        collectionPoint: item.campusCollectionPoint,
      });

      const orderData = res.data.data;

      // Simulate payment verification
      await api.post(`/merchandise/orders/${orderData.id}/verify-payment`, {
        razorpayPaymentId: 'pay_merch_' + Math.random().toString(36).substring(2, 9),
        razorpayOrderId: orderData.gatewayOrderId,
        razorpaySignature: 'sig_valid',
      });

      setConfirmedOrder({ ...orderData, status: 'PAID' });
      addToast({
        type: 'success',
        title: 'Order Placed & Paid!',
        message: `Collect your gear at ${item.campusCollectionPoint}.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Order Failed',
        message: err.response?.data?.message || 'Could not place merchandise order',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedMerchItem(null);
    setConfirmedOrder(null);
    setSelectedVariantId('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-campus-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-campus-border bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-campus-blue text-white flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-campus-slate line-clamp-1">{item.name}</h3>
              <p className="text-xs text-slate-500">Official Skyline Merchandise Order</p>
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
          {confirmedOrder ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Merchandise Order Confirmed!</h4>
              <p className="text-xs text-slate-500">
                Your order is ready for campus collection. Show this QR pickup code at the desk.
              </p>

              <div className="p-5 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs">
                  <div className="text-left">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Recipient</span>
                    <p className="font-bold text-slate-900">{user?.name}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Order ID</span>
                    <p className="font-mono font-bold text-campus-blue">
                      {confirmedOrder.orderNumber || confirmedOrder.id.substring(0, 8)}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center p-3 bg-white rounded-xl shadow-sm border border-slate-200">
                  <QRCodeSVG
                    value={`MERCH_COLLECTION:${confirmedOrder.orderNumber || confirmedOrder.id}`}
                    size={160}
                    level="H"
                  />
                </div>

                <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-left text-xs text-campus-blue flex items-center gap-2">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>Collection Location: <strong>{collectionPoint}</strong></span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white text-xs font-bold transition-colors"
              >
                Close & View in Dashboard
              </button>
            </div>
          ) : (
            <>
              {/* Product Info */}
              <div className="flex gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-20 h-20 rounded-lg object-cover shrink-0 border border-slate-200"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{item.description}</p>
                  <p className="text-xs font-mono font-bold text-campus-blue mt-1">₹{unitPrice}</p>
                </div>
              </div>

              {/* Variant / Size Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Select Size Variant:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {item.variants?.map((v: any) => {
                    const isSelected = (selectedVariantId || activeVariant?.id) === v.id;
                    const stock = getStock(v);
                    const inStock = stock > 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!inStock}
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                          isSelected
                            ? 'border-campus-blue bg-blue-50 text-campus-blue ring-1 ring-campus-blue'
                            : inStock
                            ? 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                            : 'border-slate-100 bg-slate-50 text-slate-300 line-through cursor-not-allowed'
                        }`}
                      >
                        <div className="font-mono text-sm">{v.size}</div>
                        <div className="text-[10px] font-normal text-slate-400">
                          {inStock ? `${stock} left` : 'Out'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-bold text-slate-700">Quantity:</span>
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
                    onClick={() => setQuantity(Math.min(activeVariant?.stock || 5, quantity + 1))}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Campus Collection Point */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="flex items-center gap-2 text-slate-700 font-bold">
                  <MapPin className="w-4 h-4 text-campus-blue" />
                  Campus Collection Point
                </div>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  {item.campusCollectionPoint} (Collect in person with digital order QR pass)
                </p>
              </div>

              {/* Order Total & Checkout */}
              <div className="border-t border-slate-100 pt-3">
                <div className="flex justify-between items-baseline mb-4">
                  <span className="text-xs text-slate-500">Order Total</span>
                  <span className="text-lg font-mono font-bold text-campus-slate">
                    ₹{totalPrice.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white text-xs font-bold shadow-md shadow-campus-blue/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                  Pay ₹{totalPrice} with Razorpay & Place Order
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
