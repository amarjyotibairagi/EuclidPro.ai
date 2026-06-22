"use client";
import React, { useEffect } from "react";
import { AlertCircle, Coins, ShieldCheck } from "lucide-react";

interface CreditEstimatePanelProps {
  estimatedSubModules: number;
  balance: number;
  onValidationChange: (isSufficient: boolean) => void;
}

export default function CreditEstimatePanel({
  estimatedSubModules,
  balance,
  onValidationChange
}: CreditEstimatePanelProps) {
  const curriculumCost = 8;
  const contentCostPerSubModule = 6;
  const estimatedContentCost = estimatedSubModules * contentCostPerSubModule;
  const totalEstimate = curriculumCost + estimatedContentCost;
  const isSufficient = balance >= totalEstimate;

  // Notify parent component about sufficiency of credits
  useEffect(() => {
    onValidationChange(isSufficient);
  }, [isSufficient, onValidationChange]);

  return (
    <div className="border border-color-border-subtle rounded-radius-md p-4 bg-bg-surface/30 space-y-3.5">
      <div className="flex items-center gap-2 text-brand-navy border-b border-color-border-subtle pb-1.5">
        <Coins size={16} className="text-brand-teal shrink-0" />
        <h4 className="text-xs font-bold uppercase tracking-wider">Credit Est. & Account Balance</h4>
      </div>

      <div className="grid grid-cols-2 gap-4 text-xs">
        <div className="space-y-1 text-text-secondary border-r border-color-border-subtle pr-4">
          <div className="flex justify-between items-center">
            <span>Curriculum design:</span>
            <span className="font-semibold text-brand-navy">{curriculumCost} credits</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Sub-modules ({estimatedSubModules}):</span>
            <span className="font-semibold text-brand-navy">{estimatedContentCost} credits</span>
          </div>
          <div className="flex justify-between items-center pt-1.5 border-t border-dashed border-color-border-subtle font-bold text-brand-navy">
            <span>Total estimate:</span>
            <span className="text-brand-teal font-mono">{totalEstimate} credits</span>
          </div>
        </div>

        <div className="flex flex-col justify-center pl-2 space-y-1">
          <span className="text-[10px] uppercase font-bold text-text-muted">Current Balance</span>
          <span className="text-xl font-mono font-extrabold text-brand-navy">{balance} credits</span>
          <div className="flex items-center gap-1">
            {isSufficient ? (
              <span className="text-[10px] text-color-success font-semibold flex items-center gap-0.5">
                <ShieldCheck size={12} className="shrink-0" /> Balance sufficient
              </span>
            ) : (
              <span className="text-[10px] text-color-error font-semibold flex items-center gap-0.5">
                <AlertCircle size={12} className="shrink-0" /> Insufficient credits
              </span>
            )}
          </div>
        </div>
      </div>

      {!isSufficient && (
        <div
          className="p-3 bg-color-error-bg border border-color-error/20 rounded-radius-sm flex gap-2 items-start text-xs text-color-error leading-relaxed"
          role="alert"
          aria-live="assertive"
        >
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>
            <strong>Insufficient credits:</strong> You need at least {totalEstimate} credits but only have {balance}. Contact your administrator to request a top-up.
          </span>
        </div>
      )}
    </div>
  );
}
