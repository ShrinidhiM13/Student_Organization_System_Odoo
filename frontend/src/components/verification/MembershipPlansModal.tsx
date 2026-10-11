import React, { useState, useEffect } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import {
  X,
  Award,
  CheckCircle2,
  RotateCw,
  CreditCard,
  ShieldCheck
} from 'lucide-react';

const DEFAULT_PLANS = [
  {
    id: 'plan-monthly-student',
    name: 'Monthly Membership',
    description: '1-month flexible collegiate membership with 20% event discounts and official digital pass.',
    durationMonths: 1,
    price: 200,
    benefits: ['20% ticket discount', 'Digital membership pass', 'Workshop access', 'Seat Rescue waitlist priority'],
  },
  {
    id: 'plan-annual-student',
    name: 'Annual Membership',
    description: 'Full 1-year comprehensive collegiate membership with exclusive 20% discounts, voting rights, and priority passes.',
    durationMonths: 12,
    price: 2000,
    benefits: ['Priority ticket booking', '20% discount on all flagship events', 'Annual committee voting rights', 'Official member pass'],
  },
];

export const MembershipPlansModal: React.FC = () => {
  const { membershipPlanModalOpen, setMembershipPlanModalOpen, addToast } = useUIStore();
  const { user, updateUser, switchActiveRole } = useAuthStore();

  const [plans, setPlans] = useState<any[]>(DEFAULT_PLANS);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('plan-monthly-student');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (membershipPlanModalOpen) {
      setFetching(true);
      api
        .get('/memberships/plans')
        .then((res) => {
          if (res.data?.data && res.data.data.length > 0) {
            setPlans(res.data.data);
            setSelectedPlanId(res.data.data[0].id);
          } else {
            setPlans(DEFAULT_PLANS);
            setSelectedPlanId(DEFAULT_PLANS[0].id);
          }
        })
        .catch(() => {
          setPlans(DEFAULT_PLANS);
        })
        .finally(() => setFetching(false));
    }
  }, [membershipPlanModalOpen]);

  if (!membershipPlanModalOpen) return null;

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  const handleSubscribe = async () => {
    if (!activePlan) return;
    setLoading(true);

    try {
      // 1. Create subscription order
      const res = await api.post('/memberships/subscribe', {
        planId: activePlan.id,
      });

      const { subscription, razorpayOrder } = res.data.data;

      if (razorpayOrder && (window as any).Razorpay && (activePlan.price > 0)) {
        const rzp = new (window as any).Razorpay({
          key: import.meta.env.VITE_RAZORPAY_KEY_ID || (window as any).__RAZORPAY_KEY_ID || 'rzp_test_Tm6wMbn82yxL2r',
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: 'Skyline Student Organization',
          description: `Membership: ${activePlan.name}`,
          order_id: razorpayOrder.id,
          handler: async (response: any) => {
            try {
              await api.post('/memberships/verify-payment', {
                planId: activePlan.id,
                subscriptionId: subscription?.id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              });
              updateUser({
                role: 'MEMBER',
                roles: Array.from(new Set([...(user?.roles || []), 'MEMBER'])),
                isStudentVerified: true,
              });
              switchActiveRole('MEMBER');
              setSubscribed(true);
              addToast({
                type: 'success',
                title: 'Membership Activated!',
                message: `Welcome to the official Skyline Collegiate Member cohort.`,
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
        await api.post('/memberships/verify-payment', {
          subscriptionId: subscription.id,
          razorpayPaymentId: 'pay_' + Date.now(),
          razorpayOrderId: razorpayOrder?.id || 'order_sub',
          razorpaySignature: 'sig_valid',
        });
        updateUser({
          role: 'MEMBER',
          roles: Array.from(new Set([...(user?.roles || []), 'MEMBER'])),
          isStudentVerified: true,
        });
        switchActiveRole('MEMBER');
        setSubscribed(true);
        addToast({
          type: 'success',
          title: 'Membership Activated!',
          message: `Welcome to the official Skyline Collegiate Member cohort.`,
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Subscription Failed',
        message: err.response?.data?.message || 'Could not complete membership payment',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMembershipPlanModalOpen(false);
    setSubscribed(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="relative w-full max-w-lg bg-white rounded-xl border border-black overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-black bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#6ca2fc] text-black border border-black flex items-center justify-center font-bold">
              <Award className="w-4 h-4 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">Skyline Membership Tiers</h3>
              <p className="text-xs text-[#555555]">Official Collegiate Privileges & Voting Rights</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-black hover:bg-black hover:text-white border border-black transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {subscribed ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-[#74ad00]/20 border border-black text-black mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-[#74ad00]" />
              </div>
              <h4 className="text-base font-bold text-black">Verified Member Status Active!</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Your annual membership credential has been linked to your account. You can now access member-only
                technical tracks, claim 20% discounts on all tickets, and participate in council elections.
              </p>
              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black text-xs font-bold border border-black transition-all"
              >
                Access Member Dashboard
              </button>
            </div>
          ) : fetching ? (
            <div className="py-12 flex justify-center">
              <RotateCw className="w-8 h-8 text-black animate-spin" />
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {plans.map((plan) => {
                  const isSelected = (selectedPlanId || plans[0]?.id) === plan.id;
                  let parsedBenefits = [];
                  try {
                    parsedBenefits = typeof plan.benefits === 'string' ? JSON.parse(plan.benefits) : plan.benefits;
                  } catch {
                    parsedBenefits = ['20% ticket discount', 'Free workshop passes', 'Digital Membership badge'];
                  }

                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`p-4 rounded-xl border border-black cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-slate-50 ring-2 ring-black'
                          : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-black">{plan.name}</span>
                          <span className="text-[10px] bg-[#6ca2fc] text-black border border-black px-2 py-0.5 rounded-full font-bold">
                            {plan.durationMonths} Months
                          </span>
                        </div>
                        <span className="text-base font-mono font-bold text-black">
                          ₹{Number(plan.price ?? plan.fee).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs text-[#555555] mb-3">{plan.description}</p>

                      <div className="space-y-1">
                        {Array.isArray(parsedBenefits) &&
                          parsedBenefits.map((b: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 text-xs text-black">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#74ad00] shrink-0" />
                              <span>{b}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {activePlan && (
                <div className="pt-2">
                  <button
                    onClick={handleSubscribe}
                    disabled={loading}
                    className="w-full py-3 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black text-xs font-bold border border-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <RotateCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CreditCard className="w-4 h-4" />
                    )}
                    Pay ₹{Number(activePlan.price ?? activePlan.fee).toLocaleString('en-IN')} via Razorpay & Activate Pass
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
