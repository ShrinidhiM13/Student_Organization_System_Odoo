import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { api } from '../../lib/api';
import {
  HeartHandshake,
  CheckCircle2,
  Clock,
  ListTodo,
  Calendar,
  ShieldCheck,
  QrCode,
  RotateCw,
  Receipt,
  DollarSign,
  ShoppingBag,
  ExternalLink,
  PlusCircle,
  X
} from 'lucide-react';

export const VolunteerDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [events, setEvents] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [fundraisers, setFundraisers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // QR / Ticket Scanner
  const [scanCode, setScanCode] = useState('');
  const [scanning, setScanning] = useState(false);

  // Active Sub-tab
  const [activeTab, setActiveTab] = useState<'tasks' | 'checkin' | 'fundraising' | 'claims'>('tasks');

  // Submit Volunteer Expense Claim Modal
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimAmount, setClaimAmount] = useState('');
  const [claimDescription, setClaimDescription] = useState('');
  const [claimReceiptUrl, setClaimReceiptUrl] = useState('');

  // Cash Donation Modal (Volunteers can record table collections)
  const [donationModalOpen, setDonationModalOpen] = useState(false);
  const [selectedFundraiserId, setSelectedFundraiserId] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donationAmount, setDonationAmount] = useState('');
  const [donorPhone, setDonorPhone] = useState('');

  const fetchVolunteerData = async () => {
    try {
      const [eventsRes, fundRes] = await Promise.all([
        api.get('/events').catch(() => ({ data: { data: [] } })),
        api.get('/fundraising').catch(() => ({ data: { data: [] } })),
      ]);

      const allEvents = eventsRes.data.data || [];
      setEvents(allEvents);
      setFundraisers(fundRes.data.data || []);

      // Fetch tasks across events
      let allTasks: any[] = [];
      for (const ev of allEvents.slice(0, 5)) {
        try {
          const tRes = await api.get(`/events/${ev.id}/tasks`);
          const evTasks = (tRes.data.data || []).map((t: any) => ({
            ...t,
            eventTitle: ev.title,
            eventId: ev.id,
          }));
          allTasks = [...allTasks, ...evTasks];
        } catch {
          // ignore individual event task errors
        }
      }
      setTasks(allTasks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteerData();
  }, []);

  // Toggle task status
  const toggleTaskStatus = async (task: any) => {
    const nextStatus = task.status === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    try {
      await api.patch(`/events/${task.eventId}/tasks/${task.id}/status`, {
        status: nextStatus,
      });
      addToast({
        type: 'success',
        title: 'Duty Status Updated',
        message: `Task marked as ${nextStatus}.`,
      });
      fetchVolunteerData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Status Update Failed',
        message: err.response?.data?.message || 'Could not update task status',
      });
    }
  };

  // Validate QR ticket
  const handleValidateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode.trim()) return;

    setScanning(true);
    try {
      await api.post('/ticketing/check-in', {
        bookingReference: scanCode.trim(),
      });
      addToast({
        type: 'success',
        title: 'Entrance Admitted!',
        message: `Pass #${scanCode} validated. Welcome attendee.`,
      });
      setScanCode('');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Validation Failed',
        message: err.response?.data?.message || 'Invalid or already checked-in ticket code.',
      });
    } finally {
      setScanning(false);
    }
  };

  // Submit volunteer claim
  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(claimAmount);
    if (!parsedAmount || parsedAmount <= 0) return;

    try {
      await api.post('/finance/claims', {
        amount: parsedAmount,
        description: claimDescription,
        category: 'VOLUNTEER_EXPENSE',
        receiptUrl: claimReceiptUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400',
      });
      addToast({
        type: 'success',
        title: 'Claim Submitted to Treasury',
        message: `Claim for ₹${parsedAmount} logged for Treasurer review.`,
      });
      setClaimOpen(false);
      setClaimAmount('');
      setClaimDescription('');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Claim Submission Failed',
        message: err.response?.data?.message || 'Could not submit claim',
      });
    }
  };

  // Record cash donation
  const handleRecordDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(donationAmount);
    if (!selectedFundraiserId || !parsedAmount || parsedAmount <= 0) return;

    try {
      const res = await api.post(`/fundraising/${selectedFundraiserId}/collections`, {
        amount: parsedAmount,
        donorName: donorName || 'Anonymous Cash Supporter',
        donorPhone,
        notes: 'Volunteer table collection',
      });
      addToast({
        type: 'success',
        title: 'Cash Collection Recorded',
        message: `Invoice #${res.data?.data?.invoiceNumber} generated for ₹${parsedAmount}.`,
      });
      setDonationModalOpen(false);
      setDonationAmount('');
      setDonorName('');
      setDonorPhone('');
      fetchVolunteerData();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Collection Failed',
        message: err.response?.data?.message || 'Could not record collection',
      });
    }
  };

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-black" />
            <h1 className="text-xl font-black text-black tracking-tight">Volunteer Crew Headquarters</h1>
            <span className="text-[10px] font-bold uppercase bg-[#ffc60a]/20 text-black border border-black px-2.5 py-0.5 rounded-full">
              Operations Crew
            </span>
          </div>
          <p className="text-xs text-[#555555] mt-1">
            Track assigned event shifts, verify entrance check-in at event doors, and record fundraising collections.
          </p>
        </div>

        {/* Quick Ticket Check-in Trigger */}
        <form onSubmit={handleValidateTicket} className="flex gap-2">
          <input
            type="text"
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            placeholder="Scan / Type Pass Code (e.g. SKY-2026-X)..."
            className="px-3.5 py-1.5 rounded-full border border-black text-xs font-mono focus:outline-none w-56 sm:w-64"
          />
          <button
            type="submit"
            disabled={scanning}
            className="px-4 py-1.5 rounded-full bg-[#ffc60a] text-black border border-black text-xs font-bold flex items-center gap-1.5 hover:bg-black hover:text-white transition-all disabled:opacity-50"
          >
            {scanning ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <QrCode className="w-3.5 h-3.5" />}
            Scan Pass
          </button>
        </form>
      </div>

      {/* Volunteer Sub-tab switcher */}
      <div className="flex border-b border-black gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'tasks'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <ListTodo className="w-4 h-4" />
          Assigned Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab('checkin')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'checkin'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <QrCode className="w-4 h-4" />
          Door Check-in Desk
        </button>
        <button
          onClick={() => setActiveTab('fundraising')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'fundraising'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Cash Collections ({fundraisers.length})
        </button>
        <button
          onClick={() => setActiveTab('claims')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'claims'
              ? 'border-black text-black'
              : 'border-transparent text-[#555555] hover:text-black'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Submit Expense Claim
        </button>
      </div>

      {/* ================= TAB 1: ASSIGNED TASKS ================= */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Total Assigned Tasks</div>
              <div className="text-base font-bold font-mono text-black mt-0.5">{tasks.length} Duties</div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Completed Shifts</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">{completedCount} Finished</div>
            </div>
            <div className="p-3.5 rounded-xl border border-black/10 bg-slate-50">
              <div className="text-[11px] font-semibold text-[#555555] uppercase">Pending Crew Actions</div>
              <div className="text-base font-bold font-mono text-amber-700 mt-0.5">
                {tasks.length - completedCount} In Progress
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-black p-6 space-y-4">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-black" />
              Live Volunteer Duties Roster
            </h3>

            <div className="space-y-2">
              {tasks.length === 0 ? (
                <p className="text-xs text-[#555555] text-center py-8">
                  No active volunteer duties assigned to your crew profile currently. Check with the Event Head!
                </p>
              ) : (
                tasks.map((task) => {
                  const isDone = task.status === 'COMPLETED';
                  return (
                    <div
                      key={task.id}
                      className={`p-4 rounded-xl border border-black flex items-center justify-between gap-4 transition-all ${
                        isDone ? 'bg-slate-50 opacity-75' : 'bg-white'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-black/10 bg-white font-bold">
                            {task.eventTitle || 'Campus Event'}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              task.priority === 'URGENT'
                                ? 'bg-rose-100 text-rose-800 border-rose-300'
                                : 'bg-slate-100 text-slate-800 border-black/10'
                            }`}
                          >
                            {task.priority || 'MEDIUM'}
                          </span>
                        </div>
                        <h4 className={`text-xs font-bold text-black ${isDone ? 'line-through text-[#777777]' : ''}`}>
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="text-[11px] text-[#555555]">{task.description}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleTaskStatus(task)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all shrink-0 flex items-center gap-1.5 ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-slate-200'
                            : 'bg-black text-white border-black hover:bg-emerald-600'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Completed</span>
                          </>
                        ) : (
                          <span>Mark Complete</span>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: DOOR CHECK-IN DESK ================= */}
      {activeTab === 'checkin' && (
        <div className="rounded-xl bg-white border border-black p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <QrCode className="w-5 h-5 text-black" />
              Event Operations Door Check-in Station
            </h3>
            <p className="text-xs text-[#555555] mt-0.5">
              Rapidly scan or enter participant ticket pass codes (e.g. SKY-2026-X) to admit attendees.
            </p>
          </div>

          <form onSubmit={handleValidateTicket} className="max-w-md space-y-3">
            <div>
              <label className="block text-xs font-bold text-black mb-1">Pass Code / Barcode</label>
              <input
                type="text"
                required
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
                placeholder="Scan / Type Pass Reference..."
                className="w-full px-4 py-2.5 rounded-xl border border-black font-mono text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={scanning}
              className="w-full py-2.5 rounded-full bg-black text-white hover:bg-[#6ca2fc] hover:text-black border border-black font-bold text-xs transition-all disabled:opacity-50"
            >
              {scanning ? 'Verifying Ticket in Ledger...' : 'Validate & Permit Entrance'}
            </button>
          </form>
        </div>
      )}

      {/* ================= TAB 3: CASH COLLECTIONS ================= */}
      {activeTab === 'fundraising' && (
        <div className="rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-black" />
              Table Cash Collections for Active Fundraisers
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fundraisers.map((fnd) => (
              <div key={fnd.id} className="p-4 rounded-xl border border-black bg-slate-50 space-y-3">
                <h4 className="font-bold text-sm text-black">{fnd.title}</h4>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-emerald-700 font-bold">
                    Collected: ₹{Number(fnd.collectedAmount || 0).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[#555555]">
                    Target: ₹{Number(fnd.targetAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFundraiserId(fnd.id);
                    setDonationModalOpen(true);
                  }}
                  className="w-full py-2 rounded-full bg-black text-white hover:bg-[#74ad00] hover:text-black border border-black text-xs font-bold transition-all"
                >
                  + Record Cash Donation (Issue Voucher)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 4: VOLUNTEER EXPENSE CLAIM ================= */}
      {activeTab === 'claims' && (
        <div className="rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <Receipt className="w-4 h-4 text-black" />
                Volunteer Expense Reimbursement Claim
              </h3>
              <p className="text-xs text-[#555555] mt-0.5">
                Volunteers can file expense claims with receipts for supplies or event staging.
              </p>
            </div>
            <button
              onClick={() => setClaimOpen(true)}
              className="py-1.5 px-3.5 rounded-full bg-black text-white hover:bg-[#ee5782] text-xs font-bold transition-all"
            >
              + File Expense Claim
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL: RECORD CASH DONATION ================= */}
      {donationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Log Table Cash Collection</h4>
              <button onClick={() => setDonationModalOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleRecordDonation} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Cash Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  placeholder="200"
                  className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Donor Name</label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Visitor or Student name"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Donor Phone (Optional)</label>
                <input
                  type="tel"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setDonationModalOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-[#74ad00] text-black border border-black hover:bg-black hover:text-white text-xs font-bold"
                >
                  Log &amp; Issue Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: VOLUNTEER EXPENSE CLAIM ================= */}
      {claimOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-white rounded-xl p-6 space-y-4 border border-black">
            <div className="flex items-center justify-between border-b border-black pb-3">
              <h4 className="text-sm font-bold text-black">Volunteer Expense Claim</h4>
              <button onClick={() => setClaimOpen(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <form onSubmit={handleClaimSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-black mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  placeholder="1200"
                  className="w-full px-3 py-2 rounded-lg border border-black font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Description / Memo</label>
                <input
                  type="text"
                  required
                  value={claimDescription}
                  onChange={(e) => setClaimDescription(e.target.value)}
                  placeholder="e.g. Cables & tape for stage podium"
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black mb-1">Receipt URL (Optional)</label>
                <input
                  type="url"
                  value={claimReceiptUrl}
                  onChange={(e) => setClaimReceiptUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-black focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setClaimOpen(false)}
                  className="flex-1 py-2 rounded-full border border-black text-xs font-semibold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-black text-white hover:bg-slate-800 text-xs font-bold"
                >
                  Submit Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
