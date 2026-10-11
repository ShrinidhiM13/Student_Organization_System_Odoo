import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { getSocket } from '../../lib/socket';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  RotateCw,
  ShieldCheck,
  CheckCircle2,
  Receipt,
  Users,
  PlusCircle,
  X,
  Printer,
  Calendar,
  Layers,
  Sparkles,
  MapPin,
  ChevronDown,
  ArrowRight
} from 'lucide-react';

export const FundraisingSection: React.FC = () => {
  const { user, activeRole } = useAuthStore();
  const { addToast } = useUIStore();

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // President Exhibition Creation Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTarget, setNewTarget] = useState('50000');
  const [newHeadUserId, setNewHeadUserId] = useState('');
  const [creatingLoading, setCreatingLoading] = useState(false);
  const [availableHeads, setAvailableHeads] = useState<any[]>([]);

  // Customer Invoicing Modal (Event Head / President / Volunteers)
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<any | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [itemsPurchased, setItemsPurchased] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('450');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'CASH' | 'CARD'>('UPI');
  const [invoicingLoading, setInvoicingLoading] = useState(false);
  const [issuedReceipt, setIssuedReceipt] = useState<any | null>(null);

  // Invoices Ledger Drawer Modal
  const [viewInvoicesModalOpen, setViewInvoicesModalOpen] = useState(false);
  const [campaignInvoices, setCampaignInvoices] = useState<any[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);

  const isPresident = activeRole === 'PRESIDENT' || user?.role === 'PRESIDENT';
  const isEventHead = activeRole === 'EVENT_HEAD' || user?.role === 'EVENT_HEAD';
  const isAuthorizedInvoicer =
    isPresident || isEventHead || activeRole === 'VOLUNTEER' || user?.role === 'VOLUNTEER' || user?.role === 'TREASURER';

  const fetchCampaigns = async () => {
    try {
      const res = await api.get('/fundraising');
      setCampaigns(res.data.data || []);
    } catch (err) {
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableHeads = async () => {
    if (!isPresident) return;
    try {
      const res = await api.get('/roles/users');
      const users = res.data.data || [];
      // Filter users who have EVENT_HEAD or MEMBER role
      setAvailableHeads(users);
      if (users.length > 0 && !newHeadUserId) {
        const defaultHead = users.find((u: any) => u.primaryRole === 'EVENT_HEAD' || u.role === 'EVENT_HEAD') || users[0];
        setNewHeadUserId(defaultHead.id);
      }
    } catch {
      // Fallback
      setAvailableHeads([]);
    }
  };

  const fetchInvoicesForCampaign = async (campaignId: string) => {
    setLoadingInvoices(true);
    try {
      const res = await api.get(`/fundraising/${campaignId}/invoices`);
      setCampaignInvoices(res.data.data || []);
    } catch {
      setCampaignInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    if (isPresident) fetchAvailableHeads();

    const socket = getSocket();
    socket.on('fundraising:contribution', (data: any) => {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === data.campaignId
            ? {
                ...c,
                collectedAmount: Number(c.collectedAmount || c.currentAmount || 0) + Number(data.amount),
                contributions: [...(c.contributions || []), { id: `ws-${Date.now()}`, amount: data.amount }],
              }
            : c
        )
      );
      addToast({
        type: 'info',
        title: 'Exhibition Sale Recorded!',
        message: `Invoice generated for ₹${data.amount}. Credited to Council Revenue.`,
      });
    });

    return () => {
      socket.off('fundraising:contribution');
    };
  }, [isPresident]);

  const handleCreateExhibition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || Number(newTarget) <= 0) return;

    setCreatingLoading(true);
    try {
      await api.post('/fundraising', {
        title: newTitle.trim(),
        description: newDescription.trim() || 'Student artisan craft exhibition and live customer sale booth.',
        targetAmount: Number(newTarget),
        startDate: new Date(),
        headUserId: newHeadUserId || undefined,
      });

      addToast({
        type: 'success',
        title: 'Exhibition Program Created!',
        message: `"${newTitle}" created and Event Head assigned.`,
      });

      setCreateModalOpen(false);
      setNewTitle('');
      setNewDescription('');
      setNewTarget('50000');
      fetchCampaigns();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Creation Failed',
        message: err.response?.data?.message || 'Could not create exhibition program',
      });
    } finally {
      setCreatingLoading(false);
    }
  };

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign || !customerName.trim() || Number(invoiceAmount) <= 0) return;

    setInvoicingLoading(true);
    try {
      const res = await api.post(`/fundraising/${selectedCampaign.id}/invoices`, {
        customerName: customerName.trim(),
        customerContact: customerContact.trim() || undefined,
        itemsPurchased: itemsPurchased.trim() || 'Handmade Craft / Exhibition Item',
        amount: Number(invoiceAmount),
        paymentMode,
      });

      const receiptData = res.data.data;
      setIssuedReceipt(receiptData);
      addToast({
        type: 'success',
        title: 'Customer Invoice Issued!',
        message: `Invoice #${receiptData.invoiceNumber} recorded. ₹${invoiceAmount} credited to organization revenue ledger.`,
      });

      fetchCampaigns();
      setCustomerName('');
      setCustomerContact('');
      setItemsPurchased('');
      setInvoiceAmount('450');
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Invoice Failed',
        message: err.response?.data?.message || 'Could not record customer sale invoice',
      });
    } finally {
      setInvoicingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <RotateCw className="w-8 h-8 text-black animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#777777] mb-1">
            <Receipt className="w-4 h-4 text-black" />
            Council Enterprise & Fundraising Programs
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
            Campus Artisan Craft Exhibitions & Sales
          </h1>
          <p className="text-xs sm:text-sm text-[#555555] mt-1 max-w-2xl leading-relaxed">
            Sanctioned by the Student Council President and led by appointed Event Heads. Student artisans conduct live
            sales of handmade crafts, pottery, and artwork. Every purchase generates a verified customer invoice that
            directly reflects in the organization revenue ledger.
          </p>
        </div>

        {isPresident && (
          <button
            onClick={() => {
              fetchAvailableHeads();
              setCreateModalOpen(true);
            }}
            className="py-2.5 px-5 rounded-full bg-accent hover:bg-accent/90 text-black text-xs font-bold border border-black/15 shadow-sm transition-all flex items-center gap-2 shrink-0 self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 text-black" />
            Create Exhibition Program
          </button>
        )}
      </div>

      {/* Exhibitions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {campaigns.map((camp) => {
          const current = Number(camp.collectedAmount ?? camp.currentAmount ?? 0);
          const target = Number(camp.targetAmount ?? 0);
          const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
          const assignedHeadName = camp.headUser?.name || 'Assigned Event Head';

          return (
            <div
              key={camp.id}
              className="rounded-3xl bg-white border border-black/10 p-6 sm:p-7 shadow-card hover:border-black/25 transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-yellow-light/20 text-black border border-black/15">
                    {camp.status || 'ACTIVE EXHIBITION'}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-[#555555]">
                    <Users className="w-3.5 h-3.5 text-black" />
                    <span>Lead: <strong className="text-black">{assignedHeadName}</strong></span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-black">{camp.title}</h3>
                  <p className="text-xs text-[#555555] mt-2 leading-relaxed">{camp.description}</p>
                </div>

                {/* Sales Progress Bar */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-baseline justify-between text-xs">
                    <div>
                      <span className="text-xl font-mono font-black text-black">
                        ₹{current.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[#555555] text-xs ml-2">
                        invoiced sales of ₹{target.toLocaleString('en-IN')} target
                      </span>
                    </div>
                    <span className="font-mono font-bold text-black">{percent}% Achieved</span>
                  </div>

                  <div className="w-full h-2.5 bg-black/5 rounded-full overflow-hidden border border-black/10">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-700"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => {
                    setSelectedCampaign(camp);
                    fetchInvoicesForCampaign(camp.id);
                    setViewInvoicesModalOpen(true);
                  }}
                  className="text-xs font-bold text-[#444444] hover:text-black flex items-center gap-1.5 py-1.5 px-3 rounded-full hover:bg-black/5 transition-colors"
                >
                  <Receipt className="w-3.5 h-3.5 text-black" />
                  View Invoices Ledger
                </button>

                {isAuthorizedInvoicer ? (
                  <button
                    onClick={() => {
                      setSelectedCampaign(camp);
                      setInvoiceModalOpen(true);
                    }}
                    className="py-2.5 px-5 rounded-full bg-accent hover:bg-accent/90 text-black text-xs font-bold border border-black/15 shadow-sm transition-all flex items-center gap-2"
                  >
                    <Receipt className="w-3.5 h-3.5 text-black" />
                    Issue Customer Invoice
                  </button>
                ) : (
                  <div className="text-[11px] text-[#777777] italic">
                    Visit booth to purchase crafts with verified invoice
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= 1. CREATE EXHIBITION MODAL (PRESIDENT) ================= */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-3xl border border-black/15 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-black/10 bg-[#fafafa] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-black">Create Craft Exhibition Program</h3>
                <p className="text-[11px] text-[#555555]">
                  President creates exhibition initiative and assigns an Event Head to lead sales.
                </p>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 rounded-lg text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExhibition} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-black mb-1">Exhibition Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Pratibha 2026: Campus Artisan Craft Exhibition & Sale"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-black mb-1">Assign Event Head *</label>
                <select
                  value={newHeadUserId}
                  onChange={(e) => setNewHeadUserId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black bg-white focus:outline-none focus:border-black"
                >
                  <option value="">Select Event Head...</option>
                  {availableHeads.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.primaryRole || h.role || 'Member'}) - {h.email}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-[#555555] mt-1">
                  The assigned Event Head holds authority to coordinate craft booths and issue customer invoices.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-black mb-1">Description & Craft Items Sold *</label>
                <textarea
                  rows={3}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="e.g. Student artisans conduct live sales of handmade pottery, Warli paintings, macrame accessories, and bookmarks. All purchases receive verified invoices."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-black mb-1">Sales Target Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs font-mono font-bold text-black focus:outline-none focus:border-black"
                />
              </div>

              <div className="p-3 rounded-xl bg-accent/10 border border-black/10 text-[11px] text-[#444444]">
                Customer purchases made at this exhibition are recorded via verified invoices and directly increment
                the organization's overall revenue ledger.
              </div>

              <button
                type="submit"
                disabled={creatingLoading}
                className="w-full py-3 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {creatingLoading ? (
                  <RotateCw className="w-4 h-4 animate-spin text-black" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-black" />
                )}
                Launch Exhibition & Assign Head
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= 2. ISSUE CUSTOMER SALE INVOICE MODAL ================= */}
      {invoiceModalOpen && selectedCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-3xl border border-black/15 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-black/10 bg-[#fafafa] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-black">Generate Customer Sale Invoice</h3>
                <p className="text-[11px] text-[#555555]">
                  Issue verified invoice for exhibition craft sale. Directly booked into revenue.
                </p>
              </div>
              <button
                onClick={() => {
                  setInvoiceModalOpen(false);
                  setIssuedReceipt(null);
                }}
                className="p-1 rounded-lg text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {issuedReceipt ? (
              <div className="p-6 space-y-5">
                <div className="p-5 rounded-2xl bg-green-mid/10 border border-green-mid/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-green-mid flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      OFFICIAL INVOICE ISSUED
                    </span>
                    <span className="font-mono text-xs font-bold text-black">{issuedReceipt.invoiceNumber}</span>
                  </div>

                  <div className="border-t border-green-mid/20 pt-3 space-y-1.5 text-xs text-black">
                    <div className="flex justify-between">
                      <span className="text-[#555555]">Customer:</span>
                      <strong className="text-black">{issuedReceipt.customerName}</strong>
                    </div>
                    {issuedReceipt.customerContact && (
                      <div className="flex justify-between">
                        <span className="text-[#555555]">Contact:</span>
                        <span>{issuedReceipt.customerContact}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#555555]">Items Purchased:</span>
                      <span className="text-right max-w-xs truncate">{issuedReceipt.itemsPurchased}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#555555]">Payment Mode:</span>
                      <span className="font-mono font-bold uppercase">{issuedReceipt.paymentMode}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-green-mid/20 text-sm font-extrabold font-mono">
                      <span>Total Revenue Credited:</span>
                      <span>₹{Number(issuedReceipt.amount).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2.5 rounded-full bg-white hover:bg-black/5 text-black font-bold text-xs border border-black/15 flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-4 h-4 text-black" />
                    Print Customer Receipt
                  </button>
                  <button
                    onClick={() => {
                      setIssuedReceipt(null);
                      setInvoiceModalOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-full bg-black text-white hover:bg-black/90 font-bold text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerateInvoice} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-black mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Pooja Hegde"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-black mb-1">Customer Phone / Email</label>
                    <input
                      type="text"
                      value={customerContact}
                      onChange={(e) => setCustomerContact(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-black mb-1">Payment Method</label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black bg-white focus:outline-none focus:border-black"
                    >
                      <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                      <option value="CASH">Cash at Desk</option>
                      <option value="CARD">Card POS</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">Items Purchased & Quantity *</label>
                  <input
                    type="text"
                    required
                    value={itemsPurchased}
                    onChange={(e) => setItemsPurchased(e.target.value)}
                    placeholder="e.g. 2x Terracotta Hand-painted Pots, 1x Macrame Bookmark"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-black mb-1">Total Sale Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="10"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs font-mono font-bold text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div className="p-3 rounded-xl bg-[#fafafa] border border-black/10 text-[11px] text-[#555555]">
                  Official invoice <strong>#INV-EXH-...</strong> is recorded in the double-entry database ledger.
                  Directly credits available organization balance.
                </div>

                <button
                  type="submit"
                  disabled={invoicingLoading}
                  className="w-full py-3 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  {invoicingLoading ? (
                    <RotateCw className="w-4 h-4 animate-spin text-black" />
                  ) : (
                    <Receipt className="w-4 h-4 text-black" />
                  )}
                  Issue Invoice & Book Revenue (₹{invoiceAmount})
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================= 3. INVOICES LEDGER DRAWER MODAL ================= */}
      {viewInvoicesModalOpen && selectedCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-black/15 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 border-b border-black/10 bg-[#fafafa] flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-black">
                  Customer Invoices: {selectedCampaign.title}
                </h3>
                <p className="text-[11px] text-[#555555]">
                  Verified craft purchases reflecting directly into organization revenue ledger.
                </p>
              </div>
              <button
                onClick={() => setViewInvoicesModalOpen(false)}
                className="p-1 rounded-lg text-[#555555] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              {loadingInvoices ? (
                <div className="py-12 flex justify-center">
                  <RotateCw className="w-6 h-6 text-black animate-spin" />
                </div>
              ) : campaignInvoices.length === 0 ? (
                <div className="text-center py-12 text-xs text-[#555555]">
                  No customer invoices recorded yet for this exhibition.
                </div>
              ) : (
                <div className="space-y-3">
                  {campaignInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-4 rounded-2xl bg-[#fafafa] border border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-black">{inv.receiptNumber}</span>
                          <span className="text-[9px] px-2 py-0.5 rounded bg-black/5 uppercase font-mono font-bold text-[#555555]">
                            {inv.paymentMode}
                          </span>
                          <span className="text-[10px] text-[#777777]">
                            {new Date(inv.collectedAt).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="font-bold text-black">{inv.donorName}</p>
                        <p className="text-[11px] text-[#555555]">{inv.notes || 'Craft exhibition purchase'}</p>
                        {inv.collector?.name && (
                          <p className="text-[10px] text-[#777777]">Issued by: {inv.collector.name}</p>
                        )}
                      </div>

                      <div className="text-right sm:shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-black/10">
                        <span className="text-base font-mono font-black text-black">
                          ₹{Number(inv.amount).toLocaleString('en-IN')}
                        </span>
                        <span className="block text-[10px] text-green-mid font-bold">Credited to Revenue</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
