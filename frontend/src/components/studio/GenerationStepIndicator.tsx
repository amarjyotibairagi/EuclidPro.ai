"use client";
import React from "react";
import { CheckCircle2, Circle } from "lucide-react";

interface GenerationStepIndicatorProps {
  currentStep: 1 | 2 | 3;
}

const steps = [
  { step: 1, label: "Intake Configuration" },
  { step: 2, label: "Designing Curriculum" },
  { step: 3, label: "Curriculum Review" }
];

export default function GenerationStepIndicator({ currentStep }: GenerationStepIndicatorProps) {
  return (
    <div className="w-full bg-bg-surface/50 border border-color-border-subtle p-4 rounded-radius-md flex items-center justify-between gap-4 max-w-4xl mx-auto">
      {steps.map((s, idx) => {
        const isCompleted = currentStep > s.step;
        const isActive = currentStep === s.step;

        return (
          <React.Fragment key={s.step}>
            <div className="flex items-center gap-2.5">
              {isCompleted ? (
                <CheckCircle2 size={18} className="text-color-success shrink-0" aria-hidden="true" />
              ) : isActive ? (
                <div className="w-[18px] h-[18px] rounded-full border-2 border-brand-teal flex items-center justify-center shrink-0" aria-hidden="true">
                  <div className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                </div>
              ) : (
                <Circle size={18} className="text-text-muted/60 shrink-0" aria-hidden="true" />
              )}
              <span
                className={`text-xs font-semibold ${
                  isActive ? "text-brand-navy font-bold" : isCompleted ? "text-text-muted" : "text-text-muted/60"
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`h-[1px] flex-1 transition-all ${
                  isCompleted ? "bg-color-success/50" : "bg-color-border-subtle"
                }`}
                aria-hidden="true"
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
