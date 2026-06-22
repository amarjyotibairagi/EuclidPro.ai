/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import { IT4ScenarioDecisionContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

export interface IT4ScenarioDecisionRendererProps {
  content: IT4ScenarioDecisionContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * IT4ScenarioDecisionRenderer
 * 
 * Reusable production interaction template renderer for the IT4 Scenario Decision template.
 * Presents a scenario, a set of choices, and displays feedback outcomes for selected paths.
 */
export const IT4ScenarioDecisionRenderer: React.FC<IT4ScenarioDecisionRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [imageError, setImageError] = useState(false);

  const choices = content.choices || [];
  const hasMedia = !!content.mediaUrl && !imageError;
  const isLandscape = viewportSize !== "mobile";
  const containerPadding = getTemplateViewportPadding(viewportSize);

  const handleChoiceClick = (choiceId: string) => {
    if (submitted) return;
    setSelectedId(choiceId);
  };

  const handleSubmit = () => {
    if (!selectedId) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSelectedId(null);
    setSubmitted(false);
  };

  const selectedChoice = choices.find(c => c.id === selectedId);

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Scoped CSS animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes it4FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes it4SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .it4-fade-in {
          opacity: 0;
          animation: it4FadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .it4-slide-up {
          opacity: 0;
          animation: it4SlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .it4-fade-in, .it4-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-start">
        {/* Header */}
        <div className="mb-4 select-none">
          <span className="text-[10px] font-extrabold tracking-wider uppercase text-[var(--ACCENT_PRIMARY)] px-2 py-0.5 rounded bg-[var(--BACKGROUND_SECONDARY)] border border-[var(--BORDER_PRIMARY)] inline-block mb-2.5">
            Scenario Simulation
          </span>
          <h3 className="text-sm md:text-base lg:text-lg font-bold leading-snug it4-slide-up">
            {content.question}
          </h3>
        </div>

        {/* Layout split for landscape / single stack for mobile */}
        <div className={`grid ${isLandscape && hasMedia ? "grid-cols-2 gap-6" : "grid-cols-1 gap-4"} flex-1 items-start mb-6 it4-slide-up`}>
          
          {/* Left panel: Scenario Block + optional Image */}
          <div className="space-y-4">
            {content.body && (
              <p className="text-xs md:text-sm leading-relaxed text-[var(--TEXT_SECONDARY)] bg-[var(--BACKGROUND_CARD)] p-4 rounded-xl border border-[var(--BORDER_PRIMARY)] shadow-sm">
                {content.body}
              </p>
            )}

            {content.mediaUrl && !imageError && (
              <div className="aspect-video w-full rounded-xl overflow-hidden border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)] shadow-sm">
                <img 
                  src={content.mediaUrl} 
                  alt="Scenario illustration" 
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover" 
                />
              </div>
            )}
          </div>

          {/* Right panel: Choice Stack & Feedback */}
          <div className="space-y-3">
            <span className="text-[9px] uppercase font-bold text-[var(--TEXT_SECONDARY)] tracking-wider block mb-1">
              Select your path
            </span>
            
            {choices.map((choice, idx) => {
              const isSelected = selectedId === choice.id;
              
              let borderClass = "border-[var(--BORDER_PRIMARY)] hover:border-[var(--ACCENT_PRIMARY)] hover:bg-[var(--BACKGROUND_SECONDARY)]";
              let bgClass = "bg-[var(--BACKGROUND_CARD)]";
              
              if (isSelected) {
                borderClass = submitted 
                  ? choice.isOptimal 
                    ? "border-teal-500/50 ring-1 ring-teal-500/30" 
                    : "border-amber-500/50 ring-1 ring-amber-500/30"
                  : "border-[var(--ACCENT_PRIMARY)] ring-1 ring-[var(--ACCENT_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)]";
                
                if (submitted) {
                  bgClass = choice.isOptimal ? "bg-teal-500/5" : "bg-amber-500/5";
                }
              } else if (submitted) {
                borderClass = "border-[var(--BORDER_PRIMARY)] opacity-60";
              }

              return (
                <button
                  key={choice.id || idx}
                  disabled={submitted}
                  onClick={() => handleChoiceClick(choice.id)}
                  className={`w-full text-left p-3.5 rounded-xl border flex flex-col gap-1 text-[var(--TEXT_PRIMARY)] transition-all duration-200 select-none ${borderClass} ${bgClass}`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-bold text-xs md:text-sm text-[var(--TEXT_PRIMARY)]">{choice.text}</span>
                    {submitted && isSelected && (
                      <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                        choice.isOptimal
                          ? "bg-teal-500/15 text-[var(--TEXT_PRIMARY)] border border-teal-500/30"
                          : "bg-amber-500/15 text-[var(--TEXT_PRIMARY)] border border-amber-500/30"
                      }`}>
                        {choice.isOptimal ? "Optimal Path" : "Suboptimal Path"}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Submit & Reset Button area */}
            <div className="pt-2">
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
                  Confirm Choice
                </button>
              ) : (
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 text-xs font-bold text-[var(--ACCENT_PRIMARY)] hover:opacity-80 transition-opacity mx-auto select-none py-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Path
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Feedback Region at the bottom (revealed on submit) */}
        {submitted && selectedChoice && (
          <div className="it4-fade-in">
            <div className={`p-4 rounded-xl border flex gap-3 items-start ${
              selectedChoice.isOptimal 
                ? "border-teal-500/30 bg-teal-500/5 text-teal-400" 
                : "border-amber-500/30 bg-amber-500/5 text-amber-400"
            }`}>
              {selectedChoice.isOptimal ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              )}
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider block">
                  Path Outcome
                </span>
                <p className="text-xs text-[var(--TEXT_SECONDARY)] leading-relaxed">
                  {selectedChoice.outcomeText}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
