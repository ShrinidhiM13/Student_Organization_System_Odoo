import React from 'react';
import { useUIStore } from '../../stores/uiStore';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 p-4 rounded-xl border border-black bg-white text-black transition-all animate-in slide-in-from-bottom-5"
        >
          <div className="mt-0.5 shrink-0">
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#74ad00]" />}
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-[#ee5782]" />}
            {toast.type === 'warning' && <AlertTriangle className="w-5 h-5 text-[#ffc60a]" />}
            {toast.type === 'info' && <Info className="w-5 h-5 text-[#6ca2fc]" />}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold tracking-tight text-black">{toast.title}</h4>
            <p className="text-xs text-[#555555] mt-0.5 leading-relaxed">{toast.message}</p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-black hover:bg-black hover:text-white p-1 shrink-0 rounded-full border border-black transition-all"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
