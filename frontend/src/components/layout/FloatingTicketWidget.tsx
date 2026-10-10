"use client";

import React, { useState } from "react";
import { Ticket, X, QrCode } from "lucide-react";

export const FloatingTicketWidget: React.FC = () => {
  const [showQrModal, setShowQrModal] = useState(false);

  return (
    <>
      <div
        className="fixed bottom-7 right-8 z-30 hidden lg:flex items-center gap-3 bg-slate-900/95 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-bottom-2"
        data-purpose="floating-badge-widget"
      >
        <div className="w-10 h-10 rounded-xl bg-[#0879E8] flex items-center justify-center text-white shrink-0 shadow-sm">
          <Ticket className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs font-bold leading-tight">Next Event: Campus Hackathon 2026</div>
          <div className="text-[11px] text-slate-400 leading-tight">Check-in QR ready • Starts in 3 days</div>
        </div>
        <button
          type="button"
          onClick={() => setShowQrModal(true)}
          className="ml-2 text-xs bg-white text-slate-900 font-bold px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          View QR
        </button>
      </div>

      {/* QR Code Admission Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-slate-900 text-center shadow-2xl border border-slate-200 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0879E8]">
                Student Fast-Pass Check-In
              </span>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl inline-block mb-3">
              {/* Stylized QR Code Graphic */}
              <div className="w-44 h-44 bg-white border border-slate-300 rounded-xl flex flex-col items-center justify-center p-2 shadow-inner">
                <QrCode className="w-36 h-36 text-slate-900" />
              </div>
            </div>

            <h3 className="text-base font-extrabold text-slate-900">Campus Hackathon 2026</h3>
            <p className="text-xs text-slate-500 mt-1">Ticket: TKT-HACK-884615 • Alex Morgan</p>
            <p className="text-[11px] text-emerald-600 font-bold mt-2 bg-emerald-50 py-1 px-3 rounded-full inline-block">
              ✓ Verified Student Pass
            </p>

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
            >
              Close Pass
            </button>
          </div>
        </div>
      )}
    </>
  );
};
