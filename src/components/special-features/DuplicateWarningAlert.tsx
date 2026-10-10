"use client";

import React from "react";
import { DuplicateWarning } from "@/types";
import { AlertTriangle, ExternalLink, ShieldAlert } from "lucide-react";

interface DuplicateWarningAlertProps {
  warning: DuplicateWarning;
  onViewMatchingExpense?: (id: string) => void;
}

export const DuplicateWarningAlert: React.FC<DuplicateWarningAlertProps> = ({
  warning,
  onViewMatchingExpense,
}) => {
  return (
    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-bold text-amber-900">
          <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>Potential Duplicate / Suspicious Match ({warning.confidenceScore}% Confidence)</span>
        </div>
        <span className="text-[10px] bg-amber-200 text-amber-900 font-extrabold px-2 py-0.5 rounded-full uppercase">
          Treasurer Warning
        </span>
      </div>

      <p className="text-[11px] text-amber-800 leading-relaxed">
        {warning.warningReason}
      </p>

      <div className="flex items-center justify-between pt-1 border-t border-amber-200/60 text-[11px]">
        <span className="text-amber-700 italic">
          Policy: Duplicates are flagged for human review and never auto-rejected.
        </span>
        {warning.matchedExpenseId && (
          <button
            type="button"
            onClick={() => onViewMatchingExpense && onViewMatchingExpense(warning.matchedExpenseId)}
            className="font-bold text-amber-900 hover:text-amber-950 underline flex items-center gap-1"
          >
            <span>Inspect conflicting record #{warning.matchedExpenseId}</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};
