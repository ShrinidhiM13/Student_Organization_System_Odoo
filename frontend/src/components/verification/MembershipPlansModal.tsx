import React, { useState, useEffect } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import {
  X,
  Award,
  CheckCircle2,
  RotateCw,
  Sparkles,
  CreditCard,
  ShieldCheck
} from 'lucide-react';

export const MembershipPlansModal: React.FC = () => {
  const { membershipPlanModalOpen, setMembershipPlanModalOpen, addToast } = useUIStore();
  const { user, updateUser, switchActiveRole } = useAuthStore();

  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (membershipPlanModalOpen) {
      api
        .get('/memberships/plans')
        .then((res) => {
          setPlans(res.data.data);
          if (res.data.data.length > 0) {
            setSelectedPlanId(res.data.data[0].id);
          }
        })
        .catch(console.error)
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

      // 2. Verify payment
      await api.post('/memberships/verify-payment', {
        subscriptionId: subscription.id,
        razorpayPaymentId: 'pay_sub_' + Math.random().toString(36).substring(2, 9),
        razorpayOrderId: razorpayOrder.id,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-campus-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-campus-border bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-campus-blue text-white flex items-center justify-center shadow-sm">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-campus-slate">Skyline Membership Tiers</h3>
              <p className="text-xs text-slate-500">Official Collegiate Privileges & Voting Rights</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {subscribed ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Verified Member Status Active!</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your annual membership credential has been linked to your account. You can now access member-only
                technical tracks, claim 20% discounts on all tickets, and participate in council elections.
              </p>
              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl bg-campus-blue text-white text-xs font-bold"
              >
                Access Member Dashboard
              </button>
            </div>
          ) : fetching ? (
            <div className="py-12 flex justify-center">
              <RotateCw className="w-8 h-8 text-campus-blue animate-spin" />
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
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-campus-blue bg-blue-50/50 ring-1 ring-campus-blue'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{plan.name}</span>
                          <span className="text-[10px] bg-blue-100 text-campus-blue px-2 py-0.5 rounded-full font-bold">
                            {plan.durationMonths} Months
                          </span>
                        </div>
                        <span className="text-base font-mono font-bold text-campus-blue">
                          ₹{Number(plan.price ?? plan.fee).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-3">{plan.description}</p>

                      <div className="space-y-1">
                        {Array.isArray(parsedBenefits) &&
                          parsedBenefits.map((b: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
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
                    className="w-full py-3 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white text-xs font-bold shadow-md shadow-campus-blue/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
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
