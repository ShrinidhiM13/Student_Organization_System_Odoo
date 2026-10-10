import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { getSocket } from '../../lib/socket';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  HeartHandshake,
  TrendingUp,
  DollarSign,
  Users,
  PlusCircle,
  RotateCw,
  Sparkles,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const FundraisingSection: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { addToast } = useUIStore();

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Contribute Cash Modal
  const [selectedCampaign, setSelectedCampaign] = useState<any | null>(null);
  const [cashAmount, setCashAmount] = useState('500');
  const [donorName, setDonorName] = useState('');
  const [contributeLoading, setContributeLoading] = useState(false);

  const fetchCampaigns = async () => {
    try {
      const res = await api.get('/fundraising');
      setCampaigns(res.data.data);
    } catch (err) {
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();

    // Listen to real-time WebSockets fundraising updates
    const socket = getSocket();
    socket.on('fundraising:contribution', (data: any) => {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === data.campaignId
            ? {
                ...c,
                currentAmount: Number(c.currentAmount) + Number(data.amount),
                donorCount: (c.donorCount || 0) + 1,
              }
            : c
        )
      );
      addToast({
        type: 'info',
        title: 'New Contribution Received!',
        message: `₹${Number(data.amount).toLocaleString('en-IN')} recorded towards ${data.campaignTitle || 'Campaign'}.`,
      });
    });

    return () => {
      socket.off('fundraising:contribution');
    };
  }, []);

  const handleRecordContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;

    setContributeLoading(true);
    try {
      await api.post(`/fundraising/${selectedCampaign.id}/contributions`, {
        amount: Number(cashAmount),
        donorName: donorName || user?.name || 'Anonymous Donor',
        donorEmail: user?.email,
        paymentMethod: 'CASH',
      });

      addToast({
        type: 'success',
        title: 'Contribution Recorded',
        message: `₹${cashAmount} logged into treasury ledger.`,
      });
      setSelectedCampaign(null);
      setDonorName('');
      fetchCampaigns();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Record Failed',
        message: err.response?.data?.message || 'Could not record contribution',
      });
    } finally {
      setContributeLoading(false);
    }
  };

  const isExecutive = user?.role === 'PRESIDENT' || user?.role === 'TREASURER' || user?.role === 'EVENT_HEAD';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RotateCw className="w-8 h-8 text-campus-blue animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-campus-blue mb-1">
          <HeartHandshake className="w-4 h-4" />
          Community Impact & Capital
        </div>
        <h2 className="text-2xl font-bold text-campus-slate">Active Fundraising Campaigns</h2>
        <p className="text-xs text-slate-500 mt-1">
          Transparent student-led fundraising campaigns. All collections are auditable by the Treasury.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {campaigns.map((camp) => {
          const current = Number(camp.collectedAmount ?? camp.currentAmount ?? 0);
          const target = Number(camp.targetAmount ?? 0);
          const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

          return (
            <div
              key={camp.id}
              className="rounded-2xl bg-white border border-campus-border p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-campus-blue border border-blue-200">
                    {camp.status}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{camp.contributions?.length || 0} supporters</span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-campus-slate">{camp.title}</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{camp.description}</p>

                {/* Progress Bar */}
                <div className="mt-5 space-y-2">
                  <div className="flex items-baseline justify-between text-xs">
                    <div>
                      <span className="text-lg font-mono font-bold text-campus-slate">
                        ₹{current.toLocaleString('en-IN')}
                      </span>
                      <span className="text-slate-400 text-xs ml-1.5">
                        raised of ₹{target.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-campus-blue">{percent}%</span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-campus-blue to-campus-cyan rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Live Audited via WebSockets
                </div>

                <button
                  onClick={() => setSelectedCampaign(camp)}
                  className="py-2 px-4 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white text-xs font-bold transition-all shadow-sm shadow-campus-blue/20 flex items-center gap-1.5"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  {isExecutive ? 'Record Cash / Donate' : 'Contribute Funds'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Contribute / Record Drawer Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md bg-white rounded-2xl border border-campus-border shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-campus-border bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-campus-slate">
                Record Contribution: {selectedCampaign.title}
              </h3>
              <button
                onClick={() => setSelectedCampaign(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordContribution} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Donor Full Name</label>
                <input
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder={user?.name || 'Alumni / Student Supporter'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contribution Amount (₹)</label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {['200', '500', '1000', '2500'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setCashAmount(amt)}
                      className={`py-1.5 text-xs font-mono font-bold rounded-lg border transition-colors ${
                        cashAmount === amt
                          ? 'border-campus-blue bg-blue-50 text-campus-blue'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  required
                  min="50"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-campus-blue"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500">
                This transaction triggers an atomic ledger increment and broadcasts updates in real-time
                to all active dashboard monitors via Socket.IO.
              </div>

              <button
                type="submit"
                disabled={contributeLoading}
                className="w-full py-2.5 rounded-xl bg-campus-blue hover:bg-campus-blue-hover text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                {contributeLoading ? (
                  <RotateCw className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Confirm Contribution of ₹{cashAmount}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
