import React, { useState, useEffect } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import { ImageUpload } from '../common/ImageUpload';
import {
  X,
  Receipt,
  RotateCw,
  FileCheck,
  Lock,
  AlertTriangle
} from 'lucide-react';

export const ReceiptOCRModal: React.FC = () => {
  const { receiptUploadOpen, setReceiptUploadOpen, addToast } = useUIStore();
  const { user, updateUser } = useAuthStore();

  const [receiptUrl, setReceiptUrl] = useState('');
  const [description, setDescription] = useState('Event Stage Audio Console Rental & Microphones');
  const [category, setCategory] = useState('LOGISTICS');
  const [amount, setAmount] = useState('4500');
  const [submitting, setSubmitting] = useState(false);

  // Sync latest user profile on open
  useEffect(() => {
    if (receiptUploadOpen) {
      api.get('/auth/me').then((res) => {
        if (res.data?.data) {
          updateUser(res.data.data);
        }
      }).catch(() => {});
    }
  }, [receiptUploadOpen]);

  if (!receiptUploadOpen) return null;

  const isMemberPending =
    (user?.role === 'MEMBER' || user?.primaryRole === 'MEMBER') &&
    user?.membershipStatus !== 'ACTIVE' &&
    user?.membershipStatus !== 'APPROVED' &&
    !user?.isStudentVerified &&
    user?.studentApplication?.status !== 'APPROVED';

  const handleReceiptUploaded = (url: string) => {
    setReceiptUrl(url);
  };

  // Submit Expense Claim
  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isMemberPending) {
      addToast({
        type: 'error',
        title: 'Membership Not Approved',
        message: 'Your membership is pending approval. You cannot submit expense claims until verified.',
      });
      return;
    }

    if (!receiptUrl) {
      addToast({
        type: 'error',
        title: 'Receipt Required',
        message: 'Please upload a receipt image or document before submitting.',
      });
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/finance/expense-claims', {
        title: description,
        description,
        category,
        amount: Number(amount),
        receiptUrl,
        receipts: [{ fileUrl: receiptUrl, extractedAmount: Number(amount) }],
      });

      addToast({
        type: 'success',
        title: 'Expense Claim Submitted!',
        message: 'Your claim is queued for the Treasurer to audit and disburse.',
      });
      setReceiptUploadOpen(false);
      setReceiptUrl('');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-xl bg-white rounded-2xl border border-black/10 shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-6 py-4 border-b border-black/10 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent/20 border border-black/10 text-black flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">Submit Expense Claim & Receipt</h3>
              <p className="text-xs text-[#555555]">Upload verified bill or receipt for Treasurer reimbursement review.</p>
            </div>
          </div>
          <button
            onClick={() => setReceiptUploadOpen(false)}
            className="p-1.5 rounded-full text-black hover:bg-black/5 transition-all border border-black/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isMemberPending && (
          <div className="mx-6 mt-4 p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <strong>Expense Claims Locked:</strong> Your student membership is currently in <strong>Pending Approval</strong> status. Only approved and active members may submit reimbursement claims.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitClaim} className="p-6 overflow-y-auto space-y-4">
          {/* File Upload Component for Receipts */}
          <div>
            <ImageUpload
              endpoint="/upload/receipt"
              value={receiptUrl}
              onChange={handleReceiptUploaded}
              label="Receipt or Tax Invoice Document (Required) *"
              helperText="Upload receipt photo or PDF document. Max 10MB."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-black mb-1">Expense Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs text-black focus:outline-none bg-white"
              >
                <option value="LOGISTICS">Logistics & Venue</option>
                <option value="REFRESHMENTS">Refreshments & Food</option>
                <option value="MARKETING">Marketing & Banners</option>
                <option value="TECHNICAL">Technical & Servers</option>
                <option value="MISCELLANEOUS">Miscellaneous</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-black mb-1">Claim Amount (₹)</label>
              <input
                type="number"
                required
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs font-mono font-bold text-black focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-black mb-1">Purpose / Details</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs text-black focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#fafafa] border border-black/10 text-[11px] text-[#555555]">
            <strong>Treasury Policy:</strong> All reimbursement claims must have an official receipt document attached. The President is strictly barred from approving financial claims.
          </div>

          <button
            type="submit"
            disabled={submitting || isMemberPending}
            className="w-full py-2.5 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? <RotateCw className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
            Submit Claim for Treasury Audit
          </button>
        </form>
      </div>
    </div>
  );
};
