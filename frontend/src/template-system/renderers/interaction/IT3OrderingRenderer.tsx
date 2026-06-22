import React, { useMemo, useState, useEffect } from "react";
import { ArrowUp, ArrowDown, Check, X, ShieldAlert, RotateCcw } from "lucide-react";
import { IT3OrderingContent, IT3Item } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

export interface IT3OrderingRendererProps {
  content: IT3OrderingContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * IT3OrderingRenderer
 * 
 * Reusable production interaction template renderer for the IT3 Ordering template.
 * Displays sequential items and allows ordering them using Up/Down buttons.
 */
export const IT3OrderingRenderer: React.FC<IT3OrderingRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const originalItems = useMemo(() => content.items || [], [content.items]);
  const [items, setItems] = useState<IT3Item[]>(() => [...originalItems].reverse());
  const [submitted, setSubmitted] = useState(false);

  // Initialize and shuffle (or reverse) items on load/reset to prevent hydration mismatches
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems([...originalItems].reverse());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [originalItems]);

  const handleMoveUp = (index: number) => {
    if (submitted || index === 0) return;
    setItems(prev => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      return updated;
    });
  };

  const handleMoveDown = (index: number) => {
    if (submitted || index === items.length - 1) return;
    setItems(prev => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      return updated;
    });
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    const reversed = [...originalItems].reverse();
    setItems(reversed);
  };

  // Determine correctness
  // Item is in correct position if its index in the current list matches its correctOrderIndex,
  // or (if correctOrderIndex is undefined) if its ID matches the item at the same index in the original list.
  const checkItemCorrect = (item: IT3Item, currentIndex: number) => {
    if (item.correctOrderIndex !== undefined) {
      return item.correctOrderIndex === currentIndex;
    }
    // Fallback: check original index
    const origIndex = originalItems.findIndex(oi => oi.id === item.id);
    return origIndex === currentIndex;
  };

  const allCorrect = items.every((item, idx) => checkItemCorrect(item, idx));
  const containerPadding = getTemplateViewportPadding(viewportSize);

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Scoped CSS animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes it3FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes it3SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .it3-fade-in {
          opacity: 0;
          animation: it3FadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .it3-slide-up {
          opacity: 0;
          animation: it3SlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .it3-fade-in, .it3-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col justify-center">
        {/* Question Header */}
        <div className="mb-4 select-none">
          <span className="text-[10px] font-extrabold tracking-wider uppercase text-[var(--ACCENT_PRIMARY)] px-2 py-0.5 rounded bg-[var(--BACKGROUND_SECONDARY)] border border-[var(--BORDER_PRIMARY)] inline-block mb-2">
            Ordering Sequence
          </span>
          <h3 className="text-xs md:text-sm lg:text-base font-bold leading-snug it3-slide-up">
            {content.question}
          </h3>
          <p className="text-[10px] text-[var(--TEXT_SECONDARY)] mt-1 italic it3-slide-up">
            {!submitted ? "Use the Up and Down arrows to sort the steps chronologically." : "Review the sorted sequence below."}
          </p>
        </div>

        {/* List of sortable items */}
        <div className="space-y-2.5 mb-6 it3-slide-up">
          {items.map((item, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === items.length - 1;
            const isItemCorrect = submitted && checkItemCorrect(item, idx);

            let borderClass = "border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)]";
            let indexBadgeClass = "bg-[var(--BACKGROUND_SECONDARY)] text-[var(--TEXT_SECONDARY)]";

            if (submitted) {
              borderClass = isItemCorrect 
                ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-400" 
                : "border-red-500/50 bg-red-500/5 text-red-400";
              indexBadgeClass = isItemCorrect 
                ? "bg-emerald-500/20 text-emerald-300" 
                : "bg-red-500/20 text-red-300";
            }

            return (
              <div
                key={item.id || idx}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all duration-200 ${borderClass}`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  {/* Position Badge */}
                  <span className={`w-6 h-6 rounded-lg font-mono font-bold text-[10px] flex items-center justify-center shrink-0 border border-[var(--BORDER_PRIMARY)] ${indexBadgeClass}`}>
                    {(idx + 1).toString().padStart(2, "0")}
                  </span>
                  <span className="font-semibold truncate">{item.text}</span>
                </div>

                {/* Control Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {submitted ? (
                    <span className="p-1">
                      {isItemCorrect ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <X className="w-4 h-4 text-red-500" />
                      )}
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => handleMoveUp(idx)}
                        disabled={isFirst}
                        aria-label="Move item up"
                        className={`p-1.5 rounded-lg border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)] hover:bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors ${
                          isFirst ? "opacity-30 cursor-not-allowed" : "hover:text-[var(--ACCENT_PRIMARY)]"
                        }`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveDown(idx)}
                        disabled={isLast}
                        aria-label="Move item down"
                        className={`p-1.5 rounded-lg border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)] hover:bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors ${
                          isLast ? "opacity-30 cursor-not-allowed" : "hover:text-[var(--ACCENT_PRIMARY)]"
                        }`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Submit & Reset Buttons */}
        <div className="min-h-[90px] flex flex-col justify-end">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              className="w-full py-2.5 bg-[var(--ACCENT_PRIMARY)] text-[var(--BACKGROUND_PRIMARY)] font-bold text-xs uppercase tracking-wider rounded-xl hover:opacity-90 shadow-md transition-all select-none"
            >
              Submit Sequence
            </button>
          ) : (
            <div className="space-y-3 it3-fade-in">
              <div className={`p-4 rounded-xl border flex gap-3 items-start ${
                allCorrect 
                  ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" 
                  : "border-red-500/30 bg-red-500/5 text-red-400"
              }`}>
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider block">
                    {allCorrect ? "Sequence Correct" : "Incorrect Order"}
                  </span>
                  <p className="text-xs text-[var(--TEXT_SECONDARY)] leading-relaxed">
                    {allCorrect 
                      ? (content.feedbackSuccess || "Excellent! The process steps are sequenced in the correct order.") 
                      : (content.feedbackFail || "The order is incorrect. Please rearrange the steps and try again.")}
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleReset}
                className="flex items-center gap-2 text-xs font-bold text-[var(--ACCENT_PRIMARY)] hover:opacity-80 transition-opacity mx-auto select-none"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Order
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
