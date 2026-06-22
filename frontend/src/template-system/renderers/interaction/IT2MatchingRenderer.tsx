import React, { useMemo, useState } from "react";
import { Check, X, ShieldAlert, RotateCcw } from "lucide-react";
import { IT2MatchingContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

export interface IT2MatchingRendererProps {
  content: IT2MatchingContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

const MATCH_COLORS = [
  "border-teal-500/70 bg-teal-500/10 text-[var(--TEXT_PRIMARY)]",
  "border-indigo-500/70 bg-indigo-500/10 text-[var(--TEXT_PRIMARY)]",
  "border-amber-500/70 bg-amber-500/10 text-[var(--TEXT_PRIMARY)]",
  "border-fuchsia-500/70 bg-fuchsia-500/10 text-[var(--TEXT_PRIMARY)]"
];

/**
 * IT2MatchingRenderer
 * 
 * Reusable production interaction template renderer for the IT2 Matching template.
 * Displays associated pairs and supports tap-matching between keys and values.
 */
export const IT2MatchingRenderer: React.FC<IT2MatchingRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const pairs = useMemo(() => content.pairs || [], [content.pairs]);
  
  // Local state for interactive matching
  const shuffledValues = useMemo(
    () => pairs.map(p => ({ id: p.id, value: p.value })).sort((a, b) => a.value.localeCompare(b.value)),
    [pairs]
  );
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({}); // KeyId -> ValueId mapping
  const [submitted, setSubmitted] = useState(false);

  const isLandscape = viewportSize !== "mobile";

  const handleKeyClick = (keyId: string) => {
    if (submitted) return;
    // If clicking already selected key, deselect it
    if (selectedKeyId === keyId) {
      setSelectedKeyId(null);
    } else {
      setSelectedKeyId(keyId);
    }
  };

  const handleValueClick = (valId: string) => {
    if (submitted || !selectedKeyId) return;
    
    // Create or update match
    setMatches(prev => {
      const updated = { ...prev };
      // Remove any existing key matched to this value to prevent double-matching
      Object.keys(updated).forEach(k => {
        if (updated[k] === valId) {
          delete updated[k];
        }
      });
      updated[selectedKeyId] = valId;
      return updated;
    });

    setSelectedKeyId(null);
  };

  const handleClearMatch = (keyId: string) => {
    if (submitted) return;
    setMatches(prev => {
      const updated = { ...prev };
      delete updated[keyId];
      return updated;
    });
  };

  const handleSubmit = () => {
    if (Object.keys(matches).length < pairs.length) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setMatches({});
    setSelectedKeyId(null);
    setSubmitted(false);
  };

  // Determine if overall matches are correct
  const allCorrect = pairs.every(p => matches[p.id] === p.id);
  const containerPadding = getTemplateViewportPadding(viewportSize);

  // Find match order index for coloring
  const getMatchIndex = (keyId: string) => {
    const matchedKeys = Object.keys(matches);
    return matchedKeys.indexOf(keyId);
  };

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Scoped CSS animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes it2FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes it2SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .it2-fade-in {
          opacity: 0;
          animation: it2FadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .it2-slide-up {
          opacity: 0;
          animation: it2SlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .it2-fade-in, .it2-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className="w-full max-w-3xl mx-auto flex-1 flex flex-col justify-center">
        {/* Question Header */}
        <div className="mb-4 select-none">
          <span className="text-[10px] font-extrabold tracking-wider uppercase text-[var(--ACCENT_PRIMARY)] px-2 py-0.5 rounded bg-[var(--BACKGROUND_SECONDARY)] border border-[var(--BORDER_PRIMARY)] inline-block mb-2">
            Matching Exercise
          </span>
          <h3 className="text-xs md:text-sm lg:text-base font-bold leading-snug it2-slide-up">
            {content.question}
          </h3>
          <p className="text-[10px] text-[var(--TEXT_SECONDARY)] mt-1 italic it2-slide-up">
            {!submitted ? "Tap a concept on the left, then tap its matching description on the right." : "Review your matches below."}
          </p>
        </div>

        {/* Match Area */}
        <div className={`grid ${isLandscape ? "grid-cols-2 gap-6" : "grid-cols-1 gap-4"} mb-6 it2-slide-up`}>
          {/* Left Column - Concepts */}
          <div className="space-y-2.5">
            <span className="text-[9px] uppercase font-bold text-[var(--TEXT_SECONDARY)] tracking-wider block mb-1">
              Concepts
            </span>
            {pairs.map((item, idx) => {
              const matchedValueId = matches[item.id];
              const isSelected = selectedKeyId === item.id;
              const hasMatch = matchedValueId !== undefined;
              const matchIdx = getMatchIndex(item.id);
              const colorClass = hasMatch ? MATCH_COLORS[matchIdx % MATCH_COLORS.length] : "";
              
              let borderClass = isSelected 
                ? "border-[var(--ACCENT_PRIMARY)] ring-1 ring-[var(--ACCENT_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)]" 
                : "border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)]";

              if (submitted) {
                const isCorrectPair = matchedValueId === item.id;
                borderClass = isCorrectPair 
                  ? "border-emerald-500/50 bg-emerald-500/10 text-[var(--TEXT_PRIMARY)]" 
                  : "border-red-500/50 bg-red-500/10 text-[var(--TEXT_PRIMARY)]";
              } else if (hasMatch) {
                borderClass = colorClass;
              }

              return (
                <button
                  key={item.id || idx}
                  disabled={submitted}
                  onClick={() => handleKeyClick(item.id)}
                  className={`w-full text-left p-3 rounded-xl border flex items-center justify-between text-xs transition-all duration-200 select-none ${borderClass}`}
                >
                  <span className="font-semibold">{item.key}</span>
                  {hasMatch && !submitted && (
                    <span 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearMatch(item.id);
                      }}
                      className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-black/10 hover:bg-black/20 text-inherit cursor-pointer ml-2"
                    >
                      Clear
                    </span>
                  )}
                  {submitted && (
                    <span>
                      {matchedValueId === item.id ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <X className="w-4 h-4 text-red-500" />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column - Descriptions */}
          <div className="space-y-2.5">
            <span className="text-[9px] uppercase font-bold text-[var(--TEXT_SECONDARY)] tracking-wider block mb-1">
              Descriptions
            </span>
            {shuffledValues.map((item, idx) => {
              // Find if this value is currently matched to any key
              const matchedKeyId = Object.keys(matches).find(k => matches[k] === item.id);
              const hasMatch = matchedKeyId !== undefined;
              const matchIdx = matchedKeyId ? getMatchIndex(matchedKeyId) : -1;
              const colorClass = hasMatch ? MATCH_COLORS[matchIdx % MATCH_COLORS.length] : "";

              let borderClass = "border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)]";
              
              if (submitted && matchedKeyId) {
                const isCorrectPair = matchedKeyId === item.id;
                borderClass = isCorrectPair 
                  ? "border-emerald-500/50 bg-emerald-500/10 text-[var(--TEXT_PRIMARY)]" 
                  : "border-red-500/50 bg-red-500/10 text-[var(--TEXT_PRIMARY)]";
              } else if (hasMatch) {
                borderClass = colorClass;
              } else if (selectedKeyId) {
                borderClass = "border-[var(--BORDER_PRIMARY)] hover:border-[var(--ACCENT_PRIMARY)] hover:bg-[var(--BACKGROUND_SECONDARY)]";
              }

              return (
                <button
                  key={item.id || idx}
                  disabled={submitted || !selectedKeyId}
                  onClick={() => handleValueClick(item.id)}
                  className={`w-full text-left p-3 rounded-xl border text-[11px] transition-all duration-200 select-none ${borderClass}`}
                >
                  {item.value}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Controls & Feedback */}
        <div className="min-h-[90px] flex flex-col justify-end">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={Object.keys(matches).length < pairs.length}
              className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 select-none ${
                Object.keys(matches).length === pairs.length
                  ? "bg-[var(--ACCENT_PRIMARY)] text-[var(--BACKGROUND_PRIMARY)] hover:opacity-90 shadow-md"
                  : "bg-[var(--BACKGROUND_SECONDARY)] text-[var(--TEXT_SECONDARY)] opacity-50 cursor-not-allowed border border-[var(--BORDER_PRIMARY)]"
              }`}
            >
              Submit Matches
            </button>
          ) : (
            <div className="space-y-3 it2-fade-in">
              <div className={`p-4 rounded-xl border flex gap-3 items-start ${
                allCorrect 
                  ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" 
                  : "border-red-500/30 bg-red-500/5 text-red-400"
              }`}>
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider block">
                    {allCorrect ? "All Pairs Matched" : "Incorrect Pairings"}
                  </span>
                  <p className="text-xs text-[var(--TEXT_SECONDARY)] leading-relaxed">
                    {allCorrect 
                      ? (content.feedbackSuccess || "Excellent! You paired all concepts correctly.") 
                      : (content.feedbackFail || "Some pairings are incorrect. Try again to match them properly.")}
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleReset}
                className="flex items-center gap-2 text-xs font-bold text-[var(--ACCENT_PRIMARY)] hover:opacity-80 transition-opacity mx-auto select-none"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Board
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
