"use client";
import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronRight, Coins, Loader2 } from "lucide-react";

interface CurriculumApproveBarProps {
  requestId: string;
  subModulesCount: number;
  onRejectClick: () => void;
  onApproveConfirm: () => Promise<void>;
  isApproving: boolean;
}

export default function CurriculumApproveBar({
  subModulesCount,
  onRejectClick,
  onApproveConfirm,
  isApproving
}: CurriculumApproveBarProps) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slideGenCost = subModulesCount * 6;

  const handleApproveClick = () => {
    setError(null);
    setShowConfirmModal(true);
  };

  const handleConfirm = async () => {
    setError(null);
    try {
      await onApproveConfirm();
      setShowConfirmModal(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to approve curriculum blueprint.");
    }
  };

  return (
    <>
      {/* Sticky Approve Bar */}
      <div className="bg-bg-white border-t border-color-border-subtle p-4 flex flex-col md:flex-row items-center justify-between gap-4 sticky bottom-0 left-0 right-0 z-40 shadow-md">
        <div className="flex items-center gap-2">
          <Coins size={16} className="text-brand-teal shrink-0" />
          <span className="text-xs text-text-secondary leading-relaxed">
            Approving begins slide generation. Uses{" "}
            <strong className="font-mono text-brand-teal font-bold">{slideGenCost}</strong> additional credits.
          </span>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={onRejectClick}
            disabled={isApproving}
            className="flex-1 md:flex-none px-4 h-10 border border-color-error text-color-error hover:bg-color-error-bg/20 text-xs font-semibold rounded transition-default"
          >
            Reject and Redesign
          </button>
          <button
            type="button"
            onClick={handleApproveClick}
            disabled={isApproving}
            className="flex-1 md:flex-none flex items-center justify-center gap-1 px-5 h-10 bg-brand-navy text-bg-white hover:bg-brand-teal hover:shadow-teal-glow text-xs font-bold rounded shadow-sm transition-default"
          >
            {isApproving ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Approving...
              </>
            ) : (
              <>
                Approve Curriculum
                <ChevronRight size={14} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="bg-bg-white border border-color-border-subtle rounded-radius-md max-w-sm w-full p-5 shadow-xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-color-border-subtle pb-2.5">
              <CheckCircle2 className="text-brand-teal shrink-0" size={18} />
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">Confirm Approval</h4>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              Are you sure you want to approve this curriculum? This will commit the outline and utilize{" "}
              <span className="font-bold text-brand-navy font-mono">{slideGenCost} credits</span> from your balance to initiate multi-stage slide generation.
            </p>

            {error && (
              <div className="p-3 bg-color-error-bg border border-color-error/20 rounded text-xs text-color-error flex gap-1.5 items-start">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isApproving}
                onClick={() => setShowConfirmModal(false)}
                className="px-3.5 py-2 border border-color-border-default text-brand-navy hover:bg-bg-surface text-xs font-semibold rounded transition-default"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isApproving}
                onClick={handleConfirm}
                className="flex items-center gap-1.5 px-4 py-2 bg-brand-navy text-bg-white hover:bg-brand-teal font-semibold text-xs rounded shadow-sm transition-default"
              >
                {isApproving ? (
                  <>
                    <Loader2 size={12} className="animate-spin" />
                    Approving...
                  </>
                ) : (
                  "Confirm & Deduct"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
