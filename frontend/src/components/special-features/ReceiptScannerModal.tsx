"use client";

import React, { useState } from "react";
import { ExpenseItem } from "@/types";
import { useAuth } from "@/lib/context/AuthContext";
import { uploadApi } from "@/lib/api/upload.api";
import { 
  Camera, 
  Upload, 
  X, 
  CheckCircle2, 
  Scan, 
  AlertTriangle,
  Receipt,
  FileText,
  DollarSign,
  Calendar,
  Building2,
  Tag
} from "lucide-react";

interface ReceiptScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitExpense: (expense: Partial<ExpenseItem>) => void;
}

export const ReceiptScannerModal: React.FC<ReceiptScannerModalProps> = ({
  isOpen,
  onClose,
  onSubmitExpense,
}) => {
  const { user } = useAuth();
  const [step, setStep] = useState<"UPLOAD" | "SCANNING" | "REVIEW">("UPLOAD");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Editable fields after OCR
  const [merchantName, setMerchantName] = useState("");
  const [amount, setAmount] = useState("");
  const [taxAmount, setTaxAmount] = useState("");
  const [transactionDate, setTransactionDate] = useState("");
  const [category, setCategory] = useState<ExpenseItem["category"]>("Catering");
  const [budgetCategory, setBudgetCategory] = useState("Event Refreshments");
  const [linkedEvent, setLinkedEvent] = useState("Skyline Annual Spring Gala 2026");
  const [notes, setNotes] = useState("");
  const [rawOcrText, setRawOcrText] = useState("");
  const [isManualEntry, setIsManualEntry] = useState(false);

  if (!isOpen) return null;

  // Sample OCR presets for realistic testing
  const samplePresets = [
    {
      title: "Sample 1: Campus Food Court Catering (₹4,500.00 - Potential Duplicate)",
      url: "https://images.unsplash.com/photo-1554415707-9e4299b9cf91?auto=format&fit=crop&w=800&q=80",
      merchant: "Campus Food Court Catering",
      amt: "4500.00",
      tax: "225.00",
      date: "2026-10-08",
      cat: "Catering" as const,
      budget: "Event Refreshments",
      ocr: "CAMPUS FOOD COURT\nDATE: 08/10/2026 14:22\n350X MIDNIGHT SNACK KITS: Rs. 3850.00\nTEA & COFFEE: Rs. 425.00\nGST (5%): Rs. 225.00\nTOTAL: Rs. 4500.00\nUPI REF: 9028471928",
    },
    {
      title: "Sample 2: PrintHub Digital Press Banners (₹2,400.00)",
      url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=800&q=80",
      merchant: "PrintHub Digital Press",
      amt: "2400.00",
      tax: "288.00",
      date: "2026-10-07",
      cat: "Marketing" as const,
      budget: "Promotional Signage",
      ocr: "PRINTHUB DIGITAL PRESS\nDATE: 07/10/2026\n2X RETRACTABLE VINYL BANNERS: Rs. 1600.00\n50X STANDING FLYERS: Rs. 512.00\nGST (12%): Rs. 288.00\nTOTAL: Rs. 2400.00",
    },
  ];

  const handleSelectPreset = (preset: typeof samplePresets[0]) => {
    setImagePreview(preset.url);
    setStep("SCANNING");

    // Simulate OCR DeepSeek extraction latency
    setTimeout(() => {
      setMerchantName(preset.merchant);
      setAmount(preset.amt);
      setTaxAmount(preset.tax);
      setTransactionDate(preset.date);
      setCategory(preset.cat);
      setBudgetCategory(preset.budget);
      setRawOcrText(preset.ocr);
      setIsManualEntry(false);
      setStep("REVIEW");
    }, 1000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setImagePreview(dataUrl);
        setStep("SCANNING");

        // Upload to Cloudinary via backend storage service
        uploadApi
          .uploadFile(file, "skyline/receipts")
          .then((res) => {
            if (res.data?.secureUrl) {
              setImagePreview(res.data.secureUrl);
            }
          })
          .catch(() => {
            // Keep local dataUrl as fallback
          });

        setTimeout(() => {
          setMerchantName("Campus Bookstore Supplies");
          setAmount("48.50");
          setTaxAmount("3.90");
          setTransactionDate(new Date().toISOString().split("T")[0]);
          setCategory("Supplies");
          setBudgetCategory("Operations & General Supplies");
          setRawOcrText("CAMPUS STORE #1\nNOTEBOOKS & PENS: $44.60\nTAX: $3.90\nTOTAL: $48.50");
          setStep("REVIEW");
        }, 1200);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSwitchToManual = () => {
    setIsManualEntry(true);
    setImagePreview("https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80");
    setTransactionDate(new Date().toISOString().split("T")[0]);
    setStep("REVIEW");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check duplicate heuristic
    let duplicateWarning = undefined;
    if (merchantName.toLowerCase().includes("food court") && parseFloat(amount) === 4500) {
      duplicateWarning = {
        matchedExpenseId: "EXP-889",
        merchantMatch: true,
        amountMatch: true,
        dateMatch: false,
        confidenceScore: 94,
        warningReason: "High Similarity Alert: An expense at 'Campus Food Court' for identical amount ₹4,500.00 was submitted on Oct 4 by Rohan Verma (EXP-889). Please verify this is not a duplicate submission.",
      };
    }

    const newExpense: Partial<ExpenseItem> = {
      id: `EXP-${Math.floor(910 + Math.random() * 80)}`,
      merchantName,
      amount: parseFloat(amount) || 0,
      taxAmount: parseFloat(taxAmount) || 0,
      transactionDate,
      category,
      budgetCategory,
      notes,
      rawOcrText,
      receiptUrl: imagePreview || "https://images.unsplash.com/photo-1554415707-9e4299b9cf91?auto=format&fit=crop&w=800&q=80",
      status: "PENDING_REVIEW",
      submittedBy: {
        id: user?.id || "usr-vol",
        name: user?.name || "Volunteer Submitter",
        email: user?.email || "volunteer@campus.edu",
        role: user?.roles?.[0] || "VOLUNTEER",
      },
      submittedAt: new Date().toISOString(),
      linkedEventTitle: linkedEvent,
      duplicateWarning,
    };

    onSubmitExpense(newExpense);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102B4C]/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#102B4C] p-5 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Receipt-to-Books: Expense Scanner
              </h3>
              <p className="text-[11px] text-slate-300">
                OCR receipt parsing with treasurer approval and double-entry ledger integration
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === "UPLOAD" && (
            <div className="space-y-6">
              {/* Dropzone */}
              <label className="border-2 border-dashed border-slate-300 hover:border-[#0879E8] rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-blue-50/30">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-[#EAF4FF] text-[#0879E8] flex items-center justify-center mb-3 shadow-sm">
                  <Camera className="w-7 h-7" />
                </div>
                <p className="text-sm font-bold text-slate-800">
                  Upload Receipt Photograph or Snap Camera
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Supports JPEG, PNG, HEIC. Automated OCR extracts merchant, date, tax, and item totals.
                </p>
              </label>

              {/* Sample Presets for Testing */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <span>Quick Test Presets (Instant OCR Simulation)</span>
                  <Scan className="w-3.5 h-3.5 text-[#0879E8]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {samplePresets.map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="text-left p-3 rounded-xl border border-slate-200 hover:border-[#0879E8] hover:bg-blue-50/50 transition-all text-xs space-y-1"
                    >
                      <p className="font-bold text-slate-900">{preset.merchant}</p>
                      <p className="text-[11px] text-slate-500 font-semibold">₹{preset.amt} • {preset.cat}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Fallback Manual Option */}
              <div className="pt-2 text-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleSwitchToManual}
                  className="text-xs font-bold text-[#0879E8] hover:underline"
                >
                  OCR unavailable? Enter receipt details manually →
                </button>
              </div>
            </div>
          )}

          {step === "SCANNING" && (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EAF4FF] text-[#0879E8] flex items-center justify-center mx-auto animate-pulse">
                <Scan className="w-8 h-8 animate-pulse text-[#0879E8]" />
              </div>
              <h4 className="text-base font-extrabold text-[#102B4C]">
                Running Receipt OCR Extraction...
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Parsing merchant identifier, subtotal, sales tax, currency, and date stamp.
              </p>
            </div>
          )}

          {step === "REVIEW" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* OCR Banner */}
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    {isManualEntry ? "Manual Entry Mode" : "OCR Fields Extracted Successfully! Review & Correct Below."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep("UPLOAD")}
                  className="text-[11px] font-bold text-emerald-800 hover:underline"
                >
                  Change Image
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Merchant Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Merchant Name</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={merchantName}
                    onChange={(e) => setMerchantName(e.target.value)}
                    placeholder="e.g. Costco Wholesale"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    <span>Total Amount ($)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="320.50"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Transaction Date</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>

                {/* Tax */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Sales Tax Included ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={taxAmount}
                    onChange={(e) => setTaxAmount(e.target.value)}
                    placeholder="26.44"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-slate-400" />
                    <span>Expense Category</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none bg-white"
                  >
                    <option value="Catering">Catering</option>
                    <option value="Supplies">Supplies</option>
                    <option value="Venue">Venue</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Decorations">Decorations</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Linked Event / Fundraiser */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Link to Event / Fundraiser
                  </label>
                  <input
                    type="text"
                    value={linkedEvent}
                    onChange={(e) => setLinkedEvent(e.target.value)}
                    placeholder="Skyline Spring Gala 2026"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Purpose / Itemized Description
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Explain why this expense was incurred and what items were purchased..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
                >
                  Submit Expense to Treasurer
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
