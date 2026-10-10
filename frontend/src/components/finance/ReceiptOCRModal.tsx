import React, { useState } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import {
  X,
  Receipt,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  FileCheck,
  Building2,
  DollarSign,
  Calendar,
  Sparkles
} from 'lucide-react';

export const ReceiptOCRModal: React.FC = () => {
  const { receiptUploadOpen, setReceiptUploadOpen, addToast } = useUIStore();
  const { user } = useAuthStore();

  const [receiptUrl, setReceiptUrl] = useState(
    'https://images.unsplash.com/photo-1554415707-9e49fe832807?auto=format&fit=crop&q=80&w=800'
  );
  const [description, setDescription] = useState('Event Stage Audio Console Rental & Microphones');
  const [category, setCategory] = useState('LOGISTICS');
  const [amount, setAmount] = useState('4500');

  // OCR state
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrData, setOcrData] = useState<any | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  if (!receiptUploadOpen) return null;

  // Handle OCR Extraction
  const handleRunOCR = async () => {
    setOcrLoading(true);
    setDuplicateWarning(null);

    try {
      const res = await api.post('/finance/upload-receipt', {
        receiptUrl,
      });

      const extracted = res.data.data;
      setOcrData(extracted);
      if (extracted.amount) {
        setAmount(String(extracted.amount));
      }
      if (extracted.merchantName) {
        setDescription(`Expense at ${extracted.merchantName}`);
      }

      // Check if duplicate receipt
      if (extracted.isDuplicate) {
        setDuplicateWarning(
          `Warning: Identical receipt image hash matches existing Claim #${extracted.duplicateClaimId}.`
        );
      } else {
        addToast({
          type: 'success',
          title: 'OCR Extraction Complete',
          message: `Parsed merchant: ${extracted.merchantName || 'Detected'} (₹${extracted.amount || amount})`,
        });
      }
    } catch (err: any) {
      addToast({
        type: 'warning',
        title: 'OCR Parser Notice',
        message: 'Could not automatically parse receipt fields; you may manually enter amounts below.',
      });
    } finally {
      setOcrLoading(false);
    }
  };

  // Submit Expense Claim
  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await api.post('/finance/expense-claims', {
        title: description,
        description,
        category,
        amount: Number(amount),
        receiptUrl,
        ocrExtractedData: ocrData,
      });

      addToast({
        type: 'success',
        title: 'Expense Claim Submitted!',
        message: 'Your claim is queued for the Treasurer to audit and disburse.',
      });
      setReceiptUploadOpen(false);
      setOcrData(null);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.response?.data?.message || 'Could not submit claim',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-xl bg-white rounded-2xl border border-campus-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-campus-border bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-campus-slate">Receipt-to-Books Expense Claim</h3>
              <p className="text-xs text-slate-500">AI OCR Invoice Parsing & Anti-Fraud Hash Audit</p>
            </div>
          </div>
          <button
            onClick={() => setReceiptUploadOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitClaim} className="p-6 overflow-y-auto space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Receipt / Tax Invoice Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                required
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
              />
              <button
                type="button"
                onClick={handleRunOCR}
                disabled={ocrLoading || !receiptUrl}
                className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 disabled:opacity-50"
              >
                {ocrLoading ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
                Scan with OCR
              </button>
            </div>
          </div>

          {/* Duplicate Warning */}
          {duplicateWarning && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Cryptographic Duplicate Warning</p>
                <p className="text-[11px] mt-0.5">{duplicateWarning}</p>
              </div>
            </div>
          )}

          {/* OCR Extracted Data Cards */}
          {ocrData && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                AI Vision Parsed Data:
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Merchant</span>
                  <span className="font-bold text-slate-800">{ocrData.merchantName || 'Unspecified'}</span>
                </div>
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">OCR Amount</span>
                  <span className="font-mono font-bold text-emerald-700">₹{ocrData.amount || amount}</span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expense Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
              >
                <option value="LOGISTICS">Logistics & Venue</option>
                <option value="REFRESHMENTS">Refreshments & Food</option>
                <option value="MARKETING">Marketing & Banners</option>
                <option value="TECHNICAL">Technical & Servers</option>
                <option value="MISCELLANEOUS">Miscellaneous</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Claim Amount (₹)</label>
              <input
                type="number"
                required
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-campus-blue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose / Details</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-campus-blue"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500">
            <strong>Self-Approval Prevention Policy:</strong> If you are the Treasurer, you cannot approve
            your own expense claims. Self-submitted claims require independent sign-off from the Club President.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? <RotateCw className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
            Submit Claim for Treasury Audit
          </button>
        </form>
      </div>
    </div>
  );
};
