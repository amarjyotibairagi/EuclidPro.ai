import React from "react";
import { Quote } from "lucide-react";
import { T6ApplicationContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

export interface T6ApplicationRendererProps {
  content: T6ApplicationContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * T6ApplicationRenderer
 * 
 * Reusable production learning template renderer for the T6 Application template.
 * Magazine-style editorial typographic layout for case studies, quotes, and lessons learned.
 * 
 * Architecture rules:
 * - Theme-token driven styling (uses var(--BACKGROUND_PRIMARY), var(--TEXT_ITALIC), etc.)
 * - Responsive layout: Vertical stacked cards on mobile;
 *   40% quote card / 60% context-commentary double column on Tablet/PC.
 * - Typographic elements (quote marks, accent colors, custom borders).
 * - Local staggered entry animations respecting prefers-reduced-motion.
 */
export const T6ApplicationRenderer: React.FC<T6ApplicationRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const isLandscape = viewportSize !== "mobile";
  const containerPadding = getTemplateViewportPadding(viewportSize);

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Scoped CSS animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes t6FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes t6SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .t6-fade-in {
          opacity: 0;
          animation: t6FadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t6-slide-up {
          opacity: 0;
          animation: t6SlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t6-delay-100 { animation-delay: 100ms; }
        .t6-delay-200 { animation-delay: 200ms; }
        .t6-delay-300 { animation-delay: 300ms; }
        @media (prefers-reduced-motion: reduce) {
          .t6-fade-in, .t6-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-start">
        {/* Header */}
        <div className="space-y-2 mb-4 md:mb-6 select-none">
          <h2 className="text-lg md:text-xl lg:text-2xl font-extrabold font-display leading-tight tracking-tight t6-slide-up">
            {content.title}
          </h2>
        </div>

        {/* Editorial Layout */}
        <div className={`flex ${isLandscape ? "flex-row gap-6 items-stretch" : "flex-col gap-4"} flex-1`}>
          {/* Typographic Quote Card (40% width on Landscape) */}
          <div className={`${isLandscape ? "flex-[4] max-w-md" : "w-full"} flex flex-col justify-center p-5 md:p-6 rounded-xl border-l-4 border-[var(--ACCENT_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm t6-slide-up t6-delay-100`}>
            <div className="text-[var(--ACCENT_PRIMARY)] opacity-20 mb-2">
              <Quote className="w-10 h-10 transform -scale-x-100" />
            </div>
            <blockquote className="text-sm md:text-base italic leading-relaxed text-[var(--TEXT_ITALIC,var(--TEXT_PRIMARY))] font-serif mb-4">
              &quot;{content.quote}&quot;
            </blockquote>
            {content.citation && (
              <cite className="text-[10px] md:text-xs font-bold not-italic tracking-wider uppercase text-[var(--TEXT_SECONDARY)]">
                — {content.citation}
              </cite>
            )}
          </div>

          {/* Context and Commentary columns (60% width on Landscape) */}
          <div className={`${isLandscape ? "flex-[6]" : "w-full"} flex flex-col md:grid md:grid-cols-2 gap-4 items-stretch`}>
            {/* Context block */}
            <div className="flex flex-col p-4 md:p-5 rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm t6-slide-up t6-delay-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--ACCENT_PRIMARY)] border-b border-[var(--BORDER_PRIMARY)] pb-2 mb-3">
                Situation & Context
              </h4>
              <p className="text-xs leading-relaxed text-[var(--TEXT_SECONDARY)] flex-1">
                {content.context}
              </p>
            </div>

            {/* Commentary/Lessons block */}
            <div className="flex flex-col p-4 md:p-5 rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm t6-slide-up t6-delay-300">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--ACCENT_PRIMARY)] border-b border-[var(--BORDER_PRIMARY)] pb-2 mb-3">
                Action & Commentary
              </h4>
              <p className="text-xs leading-relaxed text-[var(--TEXT_SECONDARY)] flex-1">
                {content.commentary}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
