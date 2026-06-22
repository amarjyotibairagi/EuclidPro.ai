import React from "react";
import { ShieldAlert, ArrowRight } from "lucide-react";
import { T4ProcessContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

export interface T4ProcessRendererProps {
  content: T4ProcessContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * T4ProcessRenderer
 * 
 * Reusable production learning template renderer for the T4 Process template.
 * Displays sequential workflows or chronological procedures using connected timeline nodes.
 * 
 * Architecture rules:
 * - Theme-token driven styling (uses var(--BACKGROUND_PRIMARY), var(--BACKGROUND_CARD), etc.)
 * - Validation check: steps must be between 3 and 6 steps (Min3Steps, Max6Steps).
 * - Responsive layout: Vertical timeline with vertical connector lines on mobile;
 *   Horizontal row of cards with connector arrows on tablet/PC.
 * - Local staggered entry animations respecting prefers-reduced-motion.
 */
export const T4ProcessRenderer: React.FC<T4ProcessRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const steps = content.steps || [];
  const count = steps.length;
  const isLandscape = viewportSize !== "mobile";
  const containerPadding = getTemplateViewportPadding(viewportSize);
  const longestStepTextLength = steps.reduce((max, step) => {
    return Math.max(max, `${step.title || ""} ${step.body || ""}`.length);
  }, 0);
  const compactLandscape = count >= 5 || longestStepTextLength > 150;
  const landscapeGapClass = count >= 5 ? "gap-2 md:gap-3" : "gap-2 md:gap-4";
  const landscapeCardPadding = compactLandscape ? "p-3" : "p-3.5 md:p-4";
  const landscapeTitleSize = compactLandscape ? "text-[11px] md:text-xs" : "text-xs md:text-sm";
  const landscapeBodySize = compactLandscape ? "text-[10px] md:text-[11px]" : "text-[11px] md:text-xs";

  // Validation Check: Min 3, Max 6 steps
  if (count < 3 || count > 6) {
    return (
      <div className={`w-full h-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-[var(--ERROR)] bg-red-500/5 text-red-500 rounded-xl select-none ${className}`}>
        <ShieldAlert className="w-12 h-12 mb-3 text-red-500 animate-bounce" />
        <span className="text-xs font-bold uppercase tracking-wider">Validation Error: Step Count Limit</span>
        <span className="text-[10px] text-slate-500 mt-1.5 text-center max-w-md">
          T4 Process template requires between 3 and 6 steps. Received {count} steps.
        </span>
      </div>
    );
  }

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Local staggered entrance animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes t4FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes t4SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .t4-fade-in {
          opacity: 0;
          animation: t4FadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t4-slide-up {
          opacity: 0;
          animation: t4SlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t4-delay-100 { animation-delay: 100ms; }
        .t4-delay-200 { animation-delay: 200ms; }
        ${steps.map((_, i) => `
          .t4-step-delay-${i} {
            animation-delay: ${250 + (i * 80)}ms;
          }
        `).join("\n")}
        @media (prefers-reduced-motion: reduce) {
          .t4-fade-in, .t4-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-start">
        {/* Header */}
        <div className="space-y-2 mb-4 md:mb-6 select-none">
          <h2 className="text-lg md:text-xl lg:text-2xl font-extrabold font-display leading-tight tracking-tight t4-slide-up">
            {content.title}
          </h2>
        </div>

        {/* Process Steps */}
        {isLandscape ? (
          /* Horizontal row layout for Tablet/PC */
          <div className={`flex items-stretch justify-between ${landscapeGapClass} py-3 md:py-4 my-auto`}>
            {steps.map((step, idx) => (
              <React.Fragment key={idx}>
                {/* Step Card */}
                <div className={`flex-1 flex flex-col justify-center ${landscapeCardPadding} rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm hover:shadow transition-all duration-200 t4-slide-up t4-step-delay-${idx}`}>
                  <div className="flex items-center justify-between mb-3 border-b border-[var(--BORDER_PRIMARY)] pb-2">
                    <span className="inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-mono font-bold bg-[var(--BACKGROUND_SECONDARY)] text-[var(--ACCENT_PRIMARY)] border border-[var(--BORDER_PRIMARY)]">
                      {step.label}
                    </span>
                  </div>
                  <h4 className={`${landscapeTitleSize} font-bold mb-1.5 leading-snug`}>
                    {step.title}
                  </h4>
                  <p className={`${landscapeBodySize} leading-relaxed text-[var(--TEXT_SECONDARY)]`}>
                    {step.body}
                  </p>
                </div>

                {/* Connector Arrow */}
                {idx < count - 1 && (
                  <div className="flex items-center justify-center shrink-0 self-center px-1 text-[var(--ACCENT_PRIMARY)] opacity-70 t4-fade-in t4-step-delay-${idx}">
                    <ArrowRight className="w-5 h-5 animate-pulse" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          /* Vertical stack layout for Mobile */
          <div className="flex flex-col gap-4 py-2 relative">
            {/* Symmetrical vertical line */}
            <div className="absolute left-7 top-4 bottom-4 w-0.5 bg-[var(--BORDER_PRIMARY)] opacity-50 z-0" />
            
            {steps.map((step, idx) => (
              <div 
                key={idx} 
                className={`flex gap-4 items-start relative z-10 t4-slide-up t4-step-delay-${idx}`}
              >
                {/* Timeline Circle */}
                <div className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold bg-[var(--BACKGROUND_SECONDARY)] text-[var(--ACCENT_PRIMARY)] border-2 border-[var(--BORDER_PRIMARY)] shadow-sm">
                  {step.label}
                </div>

                {/* Content Card */}
                <div className="flex-1 p-3.5 rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm">
                  <h4 className="text-xs font-bold mb-1 leading-snug">
                    {step.title}
                  </h4>
                  <p className="text-[10px] leading-relaxed text-[var(--TEXT_SECONDARY)]">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
