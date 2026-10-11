import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  Compass,
  Users,
  CheckCircle2,
  QrCode,
  HeartHandshake,
  Phone,
  RotateCw,
  PlusCircle,
  Search,
  ListTodo,
  Receipt,
  Printer
} from 'lucide-react';

export const EventHeadDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [events, setEvents] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [attendees, setAttendees] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Craft Exhibition & Customer Invoicing State
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [itemsPurchased, setItemsPurchased] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('450');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'CASH' | 'CARD'>('UPI');
  const [invoicingLoading, setInvoicingLoading] = useState(false);
  const [issuedReceipt, setIssuedReceipt] = useState<any | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);

  // QR Validation
  const [scanCode, setScanCode] = useState('');
  const [scanning, setScanning] = useState(false);

  // New task
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('Logistics');

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      const allEvents = res.data.data || [];
      setEvents(allEvents);
      if (allEvents.length > 0) {
        const myEvent =
          allEvents.find((e: any) =>
            e.assignedHeads?.some(
              (h: any) =>
                h.userId === user?.id ||
                h.user?.id === user?.id ||
                h.user?.email === user?.email
            )
          ) || allEvents[0];

        setSelectedEventId(myEvent.id);
        fetchEventDetails(myEvent.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventDetails = async (eventId: string) => {
    try {
      const [attRes, taskRes] = await Promise.all([
        api.get(`/events/${eventId}/attendees`).catch(() => ({ data: { data: [] } })),
        api.get(`/events/${eventId}/tasks`).catch(() => ({ data: { data: [] } })),
      ]);
      setAttendees(attRes.data.data || []);
      setTasks(taskRes.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCampaignsAndInvoices = async () => {
    try {
      const res = await api.get('/fundraising');
      const camps = res.data.data || [];
      setCampaigns(camps);
      if (camps.length > 0) {
        const myCamp =
          camps.find((c: any) => c.headUserId === user?.id || c.headUser?.email === user?.email) || camps[0];
        setSelectedCampaignId(myCamp.id);
        fetchCampaignInvoices(myCamp.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCampaignInvoices = async (campaignId: string) => {
    try {
      const res = await api.get(`/fundraising/${campaignId}/invoices`);
      setRecentInvoices(res.data.data || []);
    } catch {
      setRecentInvoices([]);
    }
  };

  const handleIssueExhibitionInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId || !customerName.trim() || Number(invoiceAmount) <= 0) return;

    setInvoicingLoading(true);
    try {
      const res = await api.post(`/fundraising/${selectedCampaignId}/invoices`, {
        customerName: customerName.trim(),
        customerContact: customerContact.trim() || undefined,
        itemsPurchased: itemsPurchased.trim() || 'Handmade Craft / Exhibition Item',
        amount: Number(invoiceAmount),
        paymentMode,
      });
      const data = res.data.data;
      setIssuedReceipt(data);
      addToast({
        type: 'success',
        title: 'Exhibition Invoice Issued!',
        message: `Invoice #${data.invoiceNumber} recorded. ₹${invoiceAmount} credited to organization revenue ledger.`,
      });
      setCustomerName('');
      setCustomerContact('');
      setItemsPurchased('');
      setInvoiceAmount('450');
      fetchCampaignsAndInvoices();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Invoice Failed',
        message: err.response?.data?.message || 'Could not issue invoice',
      });
    } finally {
      setInvoicingLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchCampaignsAndInvoices();
  }, []);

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
        title: 'Check-in Confirmed!',
        message: `Pass #${scanCode} validated. Entrance admitted.`,
      });
      setScanCode('');
      if (selectedEventId) fetchEventDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Validation Failed',
        message: err.response?.data?.message || 'Invalid or already used QR ticket',
      });
    } finally {
      setScanning(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedEventId) return;

    try {
      await api.post(`/events/${selectedEventId}/tasks`, {
        title: taskTitle,
        category: taskCategory,
      });
      addToast({
        type: 'success',
        title: 'Volunteer Task Assigned',
        message: 'Task published to the volunteer crew board.',
      });
      setTaskTitle('');
      fetchEventDetails(selectedEventId);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Failed to Add Task',
        message: err.response?.data?.message || 'Could not assign task',
      });
    }
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black gap-4">
        <div>
          <h1 className="text-xl font-bold text-black">Event Head Steering Deck</h1>
          <p className="text-xs text-[#555555] mt-1">
            Real-time event check-ins, volunteer task delegation, and attendee roster management.
          </p>
        </div>

        {/* QR Scanner Quick Trigger */}
        <form onSubmit={handleValidateTicket} className="flex gap-2">
          <input
            type="text"
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            placeholder="Scan / Type Pass Code (e.g. SKY-2026-X)..."
            className="px-3.5 py-1.5 rounded-full border border-black text-xs font-mono focus:outline-none"
          />
          <button
            type="submit"
            disabled={scanning}
            className="px-4 py-1.5 rounded-full bg-[#6ca2fc] text-black border border-black text-xs font-bold flex items-center gap-1.5 hover:bg-black hover:text-white transition-all disabled:opacity-50"
          >
            {scanning ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <QrCode className="w-3.5 h-3.5" />}
            Validate Pass
          </button>
        </form>
      </div>

      {/* Select Event Strip */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {events.map((ev) => {
          const isAssigned = ev.assignedHeads?.some(
            (h: any) => h.userId === user?.id || h.user?.id === user?.id || h.user?.email === user?.email
          );
          return (
            <button
              key={ev.id}
              onClick={() => {
                setSelectedEventId(ev.id);
                fetchEventDetails(ev.id);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 ${
                selectedEventId === ev.id
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black hover:bg-slate-50'
              }`}
            >
              <span>{ev.title}</span>
              {isAssigned && (
                <span className="text-[10px] bg-[#74ad00] text-black border border-black px-2 py-0.2 rounded-full font-bold">
                  Assigned Head
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Attendee Roster with Phone Call Buttons */}
        <div className="lg:col-span-2 rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-black">
              Verified Attendee Roster ({attendees.length})
            </h3>
            <span className="text-[11px] text-[#555555]">
              Includes phone triggers for emergency arrival coordination
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-black text-black font-semibold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Pass Ref</th>
                  <th className="px-3 py-2.5">Attendee</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">Check-in Status</th>
                  <th className="px-3 py-2.5 text-right">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#555555] text-xs">
                      No registered attendees for this session yet.
                    </td>
                  </tr>
                ) : (
                  attendees.map((att, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-mono font-bold text-black">
                        {att.bookingReference || `SKY-REG-${idx + 1}`}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-black">
                        {att.user?.name || 'Delegate'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="text-[10px] font-mono bg-white border border-black px-2 py-0.5 rounded-full text-black font-semibold">
                          {att.isMemberPass ? 'Member Pass' : 'General'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        {att.checkedIn ? (
                          <span className="text-[10px] font-bold text-[#74ad00] bg-white border border-[#74ad00] px-2.5 py-0.5 rounded-full">
                            Checked In
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-black bg-[#ffc60a]/20 border border-black px-2.5 py-0.5 rounded-full">
                            Awaiting Arrival
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <a
                          href={`tel:${att.user?.phone || '+919876543210'}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-black bg-white hover:bg-black hover:text-white border border-black px-2.5 py-1 rounded-full transition-all"
                        >
                          <Phone className="w-3 h-3" />
                          Call
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Volunteer Crew Task Board */}
        <div className="rounded-xl bg-white border border-black p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-black flex items-center gap-1.5">
              <ListTodo className="w-4 h-4 text-black" />
              Volunteer Crew Tasks
            </h3>
            <span className="text-[10px] font-mono bg-white border border-black px-2 py-0.5 rounded-full text-black font-semibold">
              {tasks.length} Active
            </span>
          </div>

          {/* Add task form */}
          <form onSubmit={handleCreateTask} className="space-y-2 pt-2 border-t border-black">
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Assign e.g. 'Setup VIP reception podium'..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-black focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-black focus:outline-none bg-white"
              >
                <option>Logistics</option>
                <option>Audio / Visual</option>
                <option>Registration Desk</option>
                <option>VIP Hospitality</option>
              </select>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-full bg-black hover:bg-[#6ca2fc] hover:text-black text-white text-xs font-bold border border-black transition-all"
              >
                + Assign
              </button>
            </div>
          </form>

          {/* Tasks list */}
          <div className="space-y-2 pt-2">
            {tasks.length === 0 ? (
              <p className="text-xs text-[#555555] text-center py-4">No tasks assigned yet.</p>
            ) : (
              tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-50 border border-black text-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black">
                      {task.category || 'Duty'}
                    </span>
                    <p className="font-semibold text-black mt-0.5">{task.title}</p>
                  </div>
                  <span className="text-[10px] bg-white border border-black text-black px-2 py-0.5 rounded-full font-mono font-semibold">
                    {task.status || 'ASSIGNED'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ================= CRAFT EXHIBITION SALES & CUSTOMER INVOICING DECK ================= */}
      <div className="rounded-2xl bg-white border border-black p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#555555] mb-1">
              <Receipt className="w-4 h-4 text-black" />
              Council Enterprise & Fundraising
            </div>
            <h2 className="text-lg font-bold text-black">
              Artisan Craft Exhibition & Customer Invoicing Counter
            </h2>
            <p className="text-xs text-[#555555] mt-0.5">
              Event Heads issue verified invoices for student craft sales. Invoices directly credit organization revenue.
            </p>
          </div>

          {campaigns.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-black">Exhibition Program:</span>
              <select
                value={selectedCampaignId}
                onChange={(e) => {
                  setSelectedCampaignId(e.target.value);
                  fetchCampaignInvoices(e.target.value);
                }}
                className="px-3 py-1.5 rounded-full border border-black text-xs font-bold bg-white"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Selected Exhibition Progress Banner */}
        {(() => {
          const activeCamp = campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0];
          if (!activeCamp) return null;
          const current = Number(activeCamp.collectedAmount || activeCamp.currentAmount || 0);
          const target = Number(activeCamp.targetAmount || 0);
          const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

          return (
            <div className="p-4 rounded-xl bg-[#fafafa] border border-black space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-black">{activeCamp.title}</span>
                <span className="font-mono font-bold text-black">
                  ₹{current.toLocaleString('en-IN')} / ₹{target.toLocaleString('en-IN')} ({percent}%)
                </span>
              </div>
              <div className="w-full h-2 bg-black/10 rounded-full overflow-hidden">
                <div className="h-full bg-[#6ca2fc] rounded-full" style={{ width: `${percent}%` }} />
              </div>
            </div>
          );
        })()}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Issue Customer Invoice Form */}
          <div className="rounded-xl border border-black p-5 space-y-4">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <Receipt className="w-4 h-4 text-black" />
              Issue Customer Sale Invoice
            </h3>

            {issuedReceipt ? (
              <div className="p-4 rounded-xl bg-green-50 border border-green-600 space-y-3 text-xs">
                <div className="flex items-center justify-between font-mono font-bold text-green-800">
                  <span>INVOICE RECORDED</span>
                  <span>{issuedReceipt.invoiceNumber}</span>
                </div>
                <div className="space-y-1 text-black">
                  <div>Customer: <strong>{issuedReceipt.customerName}</strong></div>
                  <div>Items: {issuedReceipt.itemsPurchased}</div>
                  <div>Mode: <strong>{issuedReceipt.paymentMode}</strong></div>
                  <div className="font-mono font-bold pt-1 border-t border-green-200">
                    Amount: ₹{issuedReceipt.amount} (Credited to Treasury)
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-1.5 rounded-full border border-black text-xs font-bold hover:bg-black hover:text-white flex items-center justify-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Receipt
                  </button>
                  <button
                    onClick={() => setIssuedReceipt(null)}
                    className="flex-1 py-1.5 rounded-full bg-black text-white text-xs font-bold"
                  >
                    Next Sale
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleIssueExhibitionInvoice} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Verma"
                    className="w-full px-3 py-1.5 rounded-full border border-black text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">Customer Phone / Contact</label>
                    <input
                      type="text"
                      value={customerContact}
                      onChange={(e) => setCustomerContact(e.target.value)}
                      placeholder="+91 98765 00000"
                      className="w-full px-3 py-1.5 rounded-full border border-black text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">Payment Mode</label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as any)}
                      className="w-full px-3 py-1.5 rounded-full border border-black text-xs bg-white"
                    >
                      <option value="UPI">UPI (GPay/PhonePe)</option>
                      <option value="CASH">Cash Desk</option>
                      <option value="CARD">Card POS</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-black mb-1">Items Sold *</label>
                  <input
                    type="text"
                    required
                    value={itemsPurchased}
                    onChange={(e) => setItemsPurchased(e.target.value)}
                    placeholder="e.g. 2x Terracotta Pots, 1x Warli Bookmark"
                    className="w-full px-3 py-1.5 rounded-full border border-black text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-black mb-1">Total Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="10"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-full border border-black text-xs font-mono font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={invoicingLoading}
                  className="w-full py-2.5 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black font-bold text-xs border border-black transition-all flex items-center justify-center gap-2"
                >
                  {invoicingLoading ? (
                    <RotateCw className="w-4 h-4 animate-spin text-black" />
                  ) : (
                    <Receipt className="w-4 h-4" />
                  )}
                  Issue Invoice & Credit Revenue (₹{invoiceAmount})
                </button>
              </form>
            )}
          </div>

          {/* Invoices Ledger */}
          <div className="rounded-xl border border-black p-5 space-y-3 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center justify-between border-b border-black pb-2">
                <span>Recent Customer Invoices</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100">
                  Total: {recentInvoices.length}
                </span>
              </h3>

              <div className="space-y-2 mt-3 max-h-64 overflow-y-auto pr-1">
                {recentInvoices.length === 0 ? (
                  <p className="text-xs text-[#555555] text-center py-8">
                    No customer invoices issued yet for this exhibition.
                  </p>
                ) : (
                  recentInvoices.slice(0, 5).map((inv) => (
                    <div
                      key={inv.id}
                      className="p-2.5 rounded-lg bg-slate-50 border border-black text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-[11px] text-black flex items-center gap-1.5">
                          <span>{inv.receiptNumber}</span>
                          <span className="text-[9px] uppercase px-1 rounded bg-black/5">{inv.paymentMode}</span>
                        </div>
                        <p className="font-semibold text-black truncate">{inv.donorName}</p>
                        <p className="text-[10px] text-[#555555] truncate">{inv.notes || 'Craft item'}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-xs text-black">₹{inv.amount}</span>
                        <span className="block text-[9px] text-[#74ad00] font-semibold">Credited</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-black text-[11px] text-[#555555]">
              Every customer invoice issued is audited by the Treasurer and automatically reflects in overall organization revenue.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
