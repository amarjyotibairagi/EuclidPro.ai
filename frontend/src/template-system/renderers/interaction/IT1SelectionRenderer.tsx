import React, { useState } from "react";
import { Check, X, ShieldAlert, RotateCcw } from "lucide-react";
import { IT1SelectionContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

export interface IT1SelectionRendererProps {
  content: IT1SelectionContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * IT1SelectionRenderer
 * 
 * Reusable production interaction template renderer for the IT1 Selection template.
 * Supports multiple choice and single selection checks.
 * 
 * Features:
 * - Theme-token based CSS variables
 * - Interactive local state: selection, submission, correctness checking, feedback reveal
 * - Accessibility-friendly keyboard and aria-labels
 * - Graceful layout scaling across viewports
 */
export const IT1SelectionRenderer: React.FC<IT1SelectionRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const options = content.options || [];
  const handleSelect = (id: string) => {
    if (submitted) return;
    setSelectedId(id);
  };

  const handleSubmit = () => {
    if (!selectedId) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSelectedId(null);
    setSubmitted(false);
  };

  const selectedOption = options.find(o => o.id === selectedId);
  const isCorrect = selectedOption?.isCorrect ?? false;
  const containerPadding = getTemplateViewportPadding(viewportSize);

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Scoped CSS animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes it1FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes it1SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .it1-fade-in {
          opacity: 0;
          animation: it1FadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .it1-slide-up {
          opacity: 0;
          animation: it1SlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .it1-fade-in, .it1-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col justify-center">
        {/* Question Header */}
        <div className="mb-6 select-none">
          <span className="text-[10px] font-extrabold tracking-wider uppercase text-[var(--ACCENT_PRIMARY)] px-2 py-0.5 rounded bg-[var(--BACKGROUND_SECONDARY)] border border-[var(--BORDER_PRIMARY)] inline-block mb-2.5">
            Knowledge Check
          </span>
          <h3 className="text-sm md:text-base lg:text-lg font-bold leading-snug it1-slide-up">
            {content.question}
          </h3>
        </div>

        {/* Options list */}
        <div className="space-y-2.5 mb-6 it1-slide-up">
          {options.map((item, idx) => {
            const isSelected = selectedId === item.id;
            const revealCorrectness = submitted && item.isCorrect;
            const revealIncorrectness = submitted && isSelected && !item.isCorrect;

            let borderClass = "border-[var(--BORDER_PRIMARY)] hover:border-[var(--ACCENT_PRIMARY)]";
            let bgClass = "bg-[var(--BACKGROUND_CARD)]";
            let textClass = "text-[var(--TEXT_PRIMARY)]";

            if (isSelected && !submitted) {
              borderClass = "border-[var(--ACCENT_PRIMARY)] ring-1 ring-[var(--ACCENT_PRIMARY)]";
              bgClass = "bg-[var(--BACKGROUND_SECONDARY)]";
            } else if (revealCorrectness) {
              borderClass = "border-emerald-500/50 ring-1 ring-emerald-500/30";
              bgClass = "bg-emerald-500/5";
              textClass = "text-emerald-400 font-semibold";
            } else if (revealIncorrectness) {
              borderClass = "border-red-500/50 ring-1 ring-red-500/30";
              bgClass = "bg-red-500/5";
              textClass = "text-red-400 font-semibold";
            } else if (submitted) {
              borderClass = "border-[var(--BORDER_PRIMARY)] opacity-60";
            }

            return (
              <button
                key={item.id || idx}
                disabled={submitted}
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--ACCENT_PRIMARY)] select-none ${borderClass} ${bgClass} ${textClass}`}
              >
                <span className="text-xs md:text-sm pr-4">{item.text}</span>
                <span className="shrink-0 flex items-center justify-center">
                  {revealCorrectness ? (
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Correct
                    </span>
                  ) : revealIncorrectness ? (
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-500/20 text-red-300 flex items-center gap-1">
                      <X className="w-3 h-3" /> Incorrect
                    </span>
                  ) : (
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                      isSelected ? "border-[var(--ACCENT_PRIMARY)] bg-[var(--ACCENT_PRIMARY)] text-[var(--BACKGROUND_PRIMARY)]" : "border-[var(--BORDER_PRIMARY)]"
                    }`}>
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Action Controls and Feedback Block */}
        <div className="min-h-[90px] flex flex-col justify-end">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={!selectedId}
              className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 select-none ${
                selectedId
                  ? "bg-[var(--ACCENT_PRIMARY)] text-[var(--BACKGROUND_PRIMARY)] hover:opacity-90 shadow-md"
                  : "bg-[var(--BACKGROUND_SECONDARY)] text-[var(--TEXT_SECONDARY)] opacity-50 cursor-not-allowed border border-[var(--BORDER_PRIMARY)]"
              }`}
            >
              Submit Answer
            </button>
          ) : (
            <div className="space-y-3 it1-fade-in">
              <div className={`p-4 rounded-xl border flex gap-3 items-start ${
                isCorrect 
                  ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" 
                  : "border-red-500/30 bg-red-500/5 text-red-400"
              }`}>
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider block">
                    {isCorrect ? "Correct Choice" : "Incorrect Choice"}
                  </span>
                  <p className="text-xs text-[var(--TEXT_SECONDARY)] leading-relaxed">
                    {isCorrect ? content.feedbackSuccess : content.feedbackFail}
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleReset}
                className="flex items-center gap-2 text-xs font-bold text-[var(--ACCENT_PRIMARY)] hover:opacity-80 transition-opacity mx-auto select-none"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
