"use client";

import React, { useState } from "react";
import { HandoverPackage, ChecklistItem } from "@/types";
import { useAuth } from "@/lib/context/AuthContext";
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  FileText,
  UserCheck,
  Key,
  FolderArchive,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface HandoverChecklistProps {
  handover: HandoverPackage;
  onUpdateHandover: (updated: HandoverPackage) => void;
}

export const HandoverChecklist: React.FC<HandoverChecklistProps> = ({
  handover,
  onUpdateHandover,
}) => {
  const { currentRole, user } = useAuth();
  const [pkg, setPkg] = useState<HandoverPackage>(handover);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const toggleItem = (itemId: string) => {
    const updatedChecklists = pkg.checklists.map((item) => {
      if (item.id === itemId) {
        return {
          ...item,
          isCompleted: !item.isCompleted,
          completedAt: !item.isCompleted ? new Date().toISOString() : undefined,
          completedBy: !item.isCompleted ? user?.name || "Marcus Thorne" : undefined,
        };
      }
      return item;
    });

    const updated = {
      ...pkg,
      checklists: updatedChecklists,
      updatedAt: new Date().toISOString(),
    };
    setPkg(updated);
    onUpdateHandover(updated);
  };

  const handleOutgoingSign = () => {
    const updated: HandoverPackage = {
      ...pkg,
      outgoingSignedAt: new Date().toISOString(),
      status: "READY_FOR_REVIEW",
      updatedAt: new Date().toISOString(),
    };
    setPkg(updated);
    onUpdateHandover(updated);
    setSuccessToast("Outgoing Officer sign-off recorded! Handover is now awaiting incoming officer acceptance.");
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleIncomingAccept = () => {
    const updated: HandoverPackage = {
      ...pkg,
      incomingAcceptedAt: new Date().toISOString(),
      status: "COMPLETED",
      accessRevocationStatus: "EXECUTED",
      updatedAt: new Date().toISOString(),
    };
    setPkg(updated);
    onUpdateHandover(updated);
    setSuccessToast("Incoming Officer accepted! Credentials and role permissions transferred, and outgoing access safely retired.");
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const totalRequired = pkg.checklists.filter((c) => c.isRequired).length;
  const completedRequired = pkg.checklists.filter((c) => c.isRequired && c.isCompleted).length;
  const progressPct = totalRequired > 0 ? Math.round((completedRequired / totalRequired) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {successToast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Handover Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">
                Club Memory • Leadership Transition
              </span>
              <span className="text-xs font-semibold text-slate-500">
                AY {pkg.academicYear}
              </span>
            </div>
            <h2 className="text-2xl font-black text-[#102B4C] mt-1">
              {pkg.role} Operational Handover
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl mt-1 leading-relaxed">
              {pkg.executiveSummary}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                Transition Status
              </span>
              <div className="text-xs font-black text-[#0879E8]">
                {pkg.status}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#EAF4FF] text-[#0879E8] font-black text-sm flex items-center justify-center border border-blue-200">
              {progressPct}%
            </div>
          </div>
        </div>

        {/* Transitioning Officers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">
              Outgoing Leader (Sign-off)
            </span>
            <p className="font-bold text-slate-900 text-sm">
              {pkg.outgoingLeader.name}
            </p>
            <p className="text-[11px] text-slate-500">{pkg.outgoingLeader.email}</p>
            {pkg.outgoingSignedAt ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Signed on {new Date(pkg.outgoingSignedAt).toLocaleDateString()}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 pt-1">
                <Clock className="w-3.5 h-3.5" />
                Awaiting Outgoing Sign-off
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">
              Incoming Leader (Acceptance)
            </span>
            <p className="font-bold text-slate-900 text-sm">
              {pkg.incomingLeader.name}
            </p>
            <p className="text-[11px] text-slate-500">{pkg.incomingLeader.email}</p>
            {pkg.incomingAcceptedAt ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 pt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Accepted on {new Date(pkg.incomingAcceptedAt).toLocaleDateString()}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 pt-1">
                <Clock className="w-3.5 h-3.5" />
                Pending Acceptance
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Flagged Discrepancies & Audit Alerts */}
      {pkg.flaggedDiscrepancies && pkg.flaggedDiscrepancies.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
          <div className="flex items-center gap-2 font-bold text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Unresolved Discrepancies & Handover Notices</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-xs text-amber-800 pl-1">
            {pkg.flaggedDiscrepancies.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Transition Checklists */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Operational Handover Checklist
            </h3>
            <p className="text-xs text-slate-500">
              Complete required items before executing credentials and authority transfer.
            </p>
          </div>
          <span className="text-xs font-bold text-[#0879E8]">
            {completedRequired} of {totalRequired} Completed
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {pkg.checklists.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`p-4 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                item.isCompleted ? "bg-slate-50/60" : "hover:bg-blue-50/30"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={item.isCompleted}
                  onChange={() => {}}
                  className="mt-1 w-4 h-4 rounded text-[#0879E8] focus:ring-blue-400 border-slate-300 cursor-pointer"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {item.category}
                    </span>
                    {item.isRequired && (
                      <span className="text-[9px] font-bold bg-red-100 text-red-700 px-1.5 py-0.2 rounded">
                        Required
                      </span>
                    )}
                  </div>
                  <p className={`text-xs font-bold mt-0.5 ${item.isCompleted ? "text-slate-400 line-through" : "text-slate-900"}`}>
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>

              {item.isCompleted && item.completedAt && (
                <div className="text-right text-[10px] text-slate-400 flex-shrink-0">
                  <span className="block font-semibold">Verified</span>
                  <span>{new Date(item.completedAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Next Steps */}
      {pkg.suggestedNextSteps && pkg.suggestedNextSteps.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#102B4C] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0879E8]" />
            <span>Recommended Priority Actions for Incoming Officer</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {pkg.suggestedNextSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[#EAF4FF] border border-blue-100 text-xs text-slate-700"
              >
                <span className="font-extrabold text-[#0879E8] mr-1">#{idx + 1}</span>
                {step}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dual Sign-off Control Strip */}
      <div className="bg-[#102B4C] p-5 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        <div>
          <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#D8F36A]" />
            <span>Authority & Role Permissions Sign-Off</span>
          </h4>
          <p className="text-[11px] text-slate-300 mt-0.5">
            Dual confirmation preserves institutional audit trail and safely reassigns operational control.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!pkg.outgoingSignedAt && (
            <button
              onClick={handleOutgoingSign}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#102B4C] text-xs font-bold shadow-md transition-all"
            >
              Sign Off as Outgoing Officer
            </button>
          )}

          {pkg.outgoingSignedAt && !pkg.incomingAcceptedAt && (
            <button
              onClick={handleIncomingAccept}
              className="px-4 py-2.5 rounded-xl bg-[#D8F36A] hover:bg-[#cbf046] text-[#102B4C] text-xs font-extrabold shadow-md transition-all flex items-center gap-1.5"
            >
              <span>Accept Handover & Assume Role</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {pkg.incomingAcceptedAt && (
            <span className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Handover Completed & Archived</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
