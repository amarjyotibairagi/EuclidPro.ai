/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { T5VisualFocusContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

export interface T5VisualFocusRendererProps {
  content: T5VisualFocusContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * T5VisualFocusRenderer
 * 
 * Reusable production learning template renderer for the T5 Visual Focus template.
 * Highlights a detailed diagram, schematic, map, or picture occupying at least 60% layout width.
 * 
 * Architecture rules:
 * - Theme-token driven styling (uses var(--BACKGROUND_PRIMARY), var(--BACKGROUND_CARD), etc.)
 * - Image fallback state: displays a beautiful placeholder with accessibility warnings if loading fails.
 * - Responsive layout: Stacks media at the top on mobile, splits into 60% media/40% sidebar on Tablet/PC.
 * - Local staggered entry animations respecting prefers-reduced-motion.
 */
export const T5VisualFocusRenderer: React.FC<T5VisualFocusRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const [imageError, setImageError] = useState(false);
  const isLandscape = viewportSize !== "mobile";
  const containerPadding = getTemplateViewportPadding(viewportSize);

  const renderMedia = () => {
    if (!content.mediaUrl || imageError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] rounded-xl p-6 select-none relative min-h-[200px]">
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1.5px, transparent 0)",
              backgroundSize: "16px 16px"
            }}
          />
          <ImageIcon className="w-12 h-12 mb-3 text-[var(--ACCENT_PRIMARY)] opacity-70 animate-pulse" />
          <span className="text-xs uppercase font-bold tracking-wider text-[var(--TEXT_SECONDARY)]">
            {content.mediaCaption || "T5 visual_focus [aspect-video]"}
          </span>
          <span className="text-[10px] text-slate-500 mt-1.5 italic text-center max-w-xs">
            {imageError ? "Image asset could not be loaded." : "No visual media asset provided."}
          </span>
        </div>
      );
    }

    return (
      <div className="w-full h-full rounded-xl overflow-hidden border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)] relative group shadow-lg flex items-center justify-center">
        <img
          src={content.mediaUrl}
          alt={content.mediaAlt || content.title}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {content.mediaCaption && (
          <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/70 text-white text-[9px] font-bold rounded uppercase tracking-wider select-none shadow-md backdrop-blur-sm border border-white/5">
            {content.mediaCaption}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className={`w-full ${isLandscape ? "h-full" : "min-h-full"} flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Scoped CSS animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes t5FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes t5SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .t5-fade-in {
          opacity: 0;
          animation: t5FadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t5-slide-up {
          opacity: 0;
          animation: t5SlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t5-delay-100 { animation-delay: 100ms; }
        .t5-delay-200 { animation-delay: 200ms; }
        @media (prefers-reduced-motion: reduce) {
          .t5-fade-in, .t5-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-start min-h-0">
        {/* Header */}
        <div className="space-y-2 mb-4 select-none">
          <h2 className="text-lg md:text-xl lg:text-2xl font-extrabold font-display leading-tight tracking-tight t5-slide-up">
            {content.title}
          </h2>
        </div>

        {/* Media and Sidebar Layout */}
        <div className={`flex ${isLandscape ? "flex-row gap-6 items-stretch min-h-0 flex-1" : "flex-col gap-4"} flex-1 min-h-0`}>
          {/* Main Visual Media Area (60% on landscape) */}
          <div className={`${isLandscape ? "flex-[3] h-full min-h-0" : "w-full aspect-video min-h-[200px]"} relative t5-fade-in t5-delay-100`}>
            {renderMedia()}
          </div>

          {/* Sidebar Area (40% on landscape) */}
          <div className={`${isLandscape ? "flex-[2] max-w-sm h-full overflow-y-auto" : "w-full"} flex flex-col p-4 md:p-5 rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm t5-slide-up t5-delay-200`}>
            {content.sidebarTitle && (
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--ACCENT_PRIMARY)] border-b border-[var(--BORDER_PRIMARY)] pb-2 mb-3">
                {content.sidebarTitle}
              </h4>
            )}
            <p className="text-xs leading-relaxed text-[var(--TEXT_SECONDARY)] flex-1">
              {content.sidebarBody}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
