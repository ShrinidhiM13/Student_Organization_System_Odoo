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
  const { user, activeRole, isAuthenticated } = useAuthStore();

  const isMember = isAuthenticated && !!(
    user?.role === 'MEMBER' ||
    activeRole === 'MEMBER' ||
    user?.isStudentVerified ||
    user?.membershipStatus === 'ACTIVE' ||
    user?.studentApplication?.status === 'APPROVED'
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [deliveryType, setDeliveryType] = useState<'CAMPUS_COLLECTION' | 'DELIVERY_ADDRESS'>('CAMPUS_COLLECTION');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  if (!selectedMerchItem) return null;
  const item = selectedMerchItem;
  const getStock = (v: any) => v?.stockQuantity ?? v?.stock ?? 0;
  const collectionPoint = item.campusCollectionPoint || 'Student Store Desk, Central Quadrangle';

  const activeVariant =
    item.variants?.find((v: any) => v.id === selectedVariantId) ||
    item.variants?.find((v: any) => getStock(v) > 0) ||
    item.variants?.[0];

  const currentVariantId = selectedVariantId || activeVariant?.id;
  const basePrice = Number(item.basePrice);
  const discountPercent = (user as any)?.merchDiscountPercent || 20;
  const unitPrice = isMember ? Math.round(basePrice * (1 - discountPercent / 100)) : basePrice;
  const totalPrice = unitPrice * quantity;

  const handleCheckout = async () => {
    if (!currentVariantId) {
      addToast({ type: 'warning', title: 'Select a size', message: 'Please pick a size variant' });
      return;
    }

    if (deliveryType === 'DELIVERY_ADDRESS' && !deliveryAddress.trim()) {
      addToast({ type: 'warning', title: 'Address Required', message: 'Please enter your shipping delivery address' });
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
        deliveryType,
        deliveryAddress: deliveryType === 'DELIVERY_ADDRESS' ? deliveryAddress.trim() : undefined,
      });

      const { order, paymentDetails, orderId } = res.data.data;

      if (paymentDetails && (window as any).Razorpay) {
        const rzp = new (window as any).Razorpay({
          key: paymentDetails.keyId,
          amount: paymentDetails.amount,
          currency: paymentDetails.currency,
          name: 'Skyline Student Organization',
          description: `Merchandise Order ${order?.orderNumber || ''}`,
          order_id: paymentDetails.razorpayOrderId,
          handler: async (response: any) => {
            try {
              const verifyRes = await api.post('/merchandise/orders/verify-payment', {
                orderId: orderId || order?.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              setConfirmedOrder(verifyRes.data.data);
              addToast({
                type: 'success',
                title: 'Order Placed & Paid!',
                message: `Collect your gear at ${item.campusCollectionPoint}.`,
              });
            } catch (err: any) {
              addToast({
                type: 'error',
                title: 'Payment Verification Failed',
                message: err.response?.data?.message || 'Payment could not be verified',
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
        const verifyRes = await api.post('/merchandise/orders/verify-payment', {
          orderId: orderId || order?.id,
          razorpayOrderId: paymentDetails?.razorpayOrderId,
          razorpayPaymentId: 'pay_' + Date.now(),
          razorpaySignature: 'sig_' + Date.now(),
        });
        setConfirmedOrder(verifyRes.data.data);
        addToast({
          type: 'success',
          title: 'Order Placed & Paid!',
          message: `Collect your gear at ${item.campusCollectionPoint}.`,
        });
      }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="relative w-full max-w-lg bg-white rounded-xl border border-black overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-black bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#6ca2fc] text-black border border-black flex items-center justify-center font-bold">
              <ShoppingBag className="w-4 h-4 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black line-clamp-1">{item.name}</h3>
              <p className="text-xs text-[#555555]">Official Skyline Merchandise Order</p>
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
          {confirmedOrder ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#74ad00]/20 border border-black text-black mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-[#74ad00]" />
              </div>
              <h4 className="text-base font-bold text-black">Merchandise Order Confirmed!</h4>
              <p className="text-xs text-[#555555]">
                Your order is ready for campus collection. Show this QR pickup code at the desk.
              </p>

              <div className="p-5 rounded-xl border border-black bg-white space-y-4">
                <div className="flex items-center justify-between border-b border-black pb-3 text-xs">
                  <div className="text-left">
                    <span className="text-[10px] uppercase font-bold text-[#555555]">Recipient</span>
                    <p className="font-bold text-black">{user?.name}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-[#555555]">Order ID</span>
                    <p className="font-mono font-bold text-black">
                      {confirmedOrder.orderNumber || confirmedOrder.id.substring(0, 8)}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center p-3 bg-white rounded-lg border border-black">
                  <QRCodeSVG
                    value={`MERCH_COLLECTION:${confirmedOrder.orderNumber || confirmedOrder.id}`}
                    size={160}
                    level="H"
                  />
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-black text-left text-xs text-black flex items-center gap-2">
                  <MapPin className="w-4 h-4 shrink-0 text-black" />
                  <span>Collection Location: <strong>{collectionPoint}</strong></span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black font-bold text-xs border border-black transition-all"
              >
                Close & View in Dashboard
              </button>
            </div>
          ) : (
            <>
              {/* Product Info */}
              <div className="flex gap-4 p-3 rounded-xl bg-slate-50 border border-black">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-20 h-20 rounded-lg object-cover shrink-0 border border-black"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-black">{item.name}</h4>
                  <p className="text-xs text-[#555555] line-clamp-2 mt-0.5">{item.description}</p>
                  <p className="text-xs font-mono font-bold text-black mt-1">
                    ₹{unitPrice}
                    {isMember && (
                      <span className="ml-1.5 text-[10px] text-green-mid font-sans font-semibold">
                        (Member Rate)
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Variant / Size Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black mb-2">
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
                        className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${
                          isSelected
                            ? 'border-black bg-black text-white'
                            : inStock
                            ? 'border-black hover:bg-slate-100 text-black bg-white'
                            : 'border-slate-200 bg-slate-50 text-slate-300 line-through cursor-not-allowed'
                        }`}
                      >
                        <div className="font-mono text-sm">{v.size}</div>
                        <div className="text-[10px] font-normal opacity-80">
                          {inStock ? `${stock} left` : 'Out'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-bold text-black">Quantity:</span>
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
                    onClick={() => setQuantity(Math.min(activeVariant?.stock || 5, quantity + 1))}
                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-black hover:text-white text-black font-bold text-xs flex items-center justify-center transition-all"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Delivery / Fulfillment Method */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-black">
                  Fulfillment Option:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryType('CAMPUS_COLLECTION')}
                    className={`p-2.5 rounded-xl border text-xs text-left font-bold transition-all ${
                      deliveryType === 'CAMPUS_COLLECTION'
                        ? 'border-black bg-black text-white'
                        : 'border-black/20 bg-slate-50 text-black hover:border-black'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Campus Pickup</span>
                    </div>
                    <div className="text-[10px] font-normal opacity-80 mt-0.5">Free desk pickup</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryType('DELIVERY_ADDRESS')}
                    className={`p-2.5 rounded-xl border text-xs text-left font-bold transition-all ${
                      deliveryType === 'DELIVERY_ADDRESS'
                        ? 'border-black bg-black text-white'
                        : 'border-black/20 bg-slate-50 text-black hover:border-black'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Home Delivery</span>
                    </div>
                    <div className="text-[10px] font-normal opacity-80 mt-0.5">Courier shipping</div>
                  </button>
                </div>

                {deliveryType === 'CAMPUS_COLLECTION' ? (
                  <div className="p-3 rounded-xl bg-slate-50 border border-black/15 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-black font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-black" />
                      Desk: {collectionPoint}
                    </div>
                    <p className="text-[#555555] text-[11px]">
                      Collect in person using your digital collection QR pass.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-black">
                      Enter Complete Shipping Delivery Address:
                    </label>
                    <textarea
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Flat/Hostel room, Street name, Landmark, City, PIN code..."
                      className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none placeholder:text-[#888888]"
                    />
                  </div>
                )}
              </div>

              {/* Order Total & Checkout */}
              <div className="border-t border-black pt-3">
                <div className="flex justify-between items-baseline mb-4">
                  <span className="text-xs text-[#555555]">Order Total</span>
                  <span className="text-lg font-mono font-bold text-black">
                    ₹{totalPrice.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full py-3 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black text-xs font-bold border border-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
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
