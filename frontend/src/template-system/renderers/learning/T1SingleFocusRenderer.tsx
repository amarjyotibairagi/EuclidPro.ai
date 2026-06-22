/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react";
import { Cpu, BookOpen, Layers, Activity, Sparkles, type LucideIcon } from "lucide-react";
import { T1SingleFocusContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

const IconMap: Record<string, LucideIcon> = {
  Cpu,
  BookOpen,
  Layers,
  Activity,
  Sparkles
};

export interface T1SingleFocusRendererProps {
  content: T1SingleFocusContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * T1SingleFocusRenderer
 * 
 * Production-style template renderer for the T1 Single Focus learning template.
 * Highlights a single concept, warning, or core definition with maximum prominence.
 * 
 * Architecture rules:
 * - Theme-token based styling (uses var(--BACKGROUND_PRIMARY), var(--TEXT_PRIMARY), etc.)
 * - Dynamic layout arrangement based on viewport size (Portrait stack vs Symmetrical columns)
 * - Safe text wrapping and scroll-free layout
 * - Local subtle entry animations respecting prefers-reduced-motion
 */
export const T1SingleFocusRenderer: React.FC<T1SingleFocusRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const [imageError, setImageError] = useState(false);
  
  const isPC = viewportSize === "pc";
  const isTablet = viewportSize === "tablet";
  const isLandscape = viewportSize !== "mobile";
  const hasMedia = !!content.mediaUrl;
  const IconComponent = (content.icon && IconMap[content.icon]) || Cpu;

  const containerPadding = getTemplateViewportPadding(viewportSize, "p-2.5 md:p-8");
  const contentMaxWidth = isPC ? "max-w-7xl" : isTablet ? "max-w-5xl" : "max-w-4xl";
  const contentGap = isPC ? "gap-12" : isTablet ? "gap-10" : "gap-8";
  const titleSize = isPC
    ? "text-4xl font-extrabold font-display leading-tight tracking-tight"
    : isTablet
    ? "text-3xl font-extrabold font-display leading-tight tracking-tight"
    : "text-xl md:text-2xl lg:text-3xl font-extrabold font-display leading-tight tracking-tight";
  const bodySize = isPC
    ? "text-lg leading-relaxed text-[var(--TEXT_SECONDARY)]"
    : isTablet
    ? "text-base leading-relaxed text-[var(--TEXT_SECONDARY)]"
    : "text-xs md:text-sm leading-relaxed text-[var(--TEXT_SECONDARY)]";
  const textBlockWidth = isPC ? "flex-[1.1]" : "flex-1";

  const renderMedia = () => {
    if (!hasMedia || imageError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] rounded-xl relative overflow-hidden p-6 select-none">
          <div 
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1.5px, transparent 0)",
              backgroundSize: "16px 16px"
            }}
          />
          <IconComponent className="w-12 h-12 mb-3 text-[var(--ACCENT_PRIMARY)] t1-fade-in t1-delay-100" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--TEXT_SECONDARY)]">
            {content.mediaCaption || "T1 media_container [aspect-video]"}
          </span>
          {imageError && (
            <span className="text-[9px] text-slate-500 mt-1.5 italic">
              Fallback illustration (media asset not found)
            </span>
          )}
        </div>
      );
    }

    return (
      <div className="w-full h-full rounded-xl overflow-hidden border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)] relative group shadow-lg">
        <img 
          src={content.mediaUrl} 
          alt={content.mediaAlt || content.title} 
          onError={() => setImageError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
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
    <div className={`w-full min-h-full flex flex-col justify-center items-center ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Subtle animation styling injected locally to maintain Next.js SSR compatibility */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes t1FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes t1SlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .t1-fade-in {
          opacity: 0;
          animation: t1FadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t1-slide-up {
          opacity: 0;
          animation: t1SlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t1-delay-100 { animation-delay: 150ms; }
        .t1-delay-200 { animation-delay: 300ms; }
        @media (prefers-reduced-motion: reduce) {
          .t1-fade-in, .t1-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div
        className={`w-full ${contentMaxWidth} mx-auto flex ${contentGap} items-center justify-center ${
          isLandscape && hasMedia ? "flex-row text-left" : "flex-col text-center"
        } transition-all duration-500`}
      >
        {/* Visual Media Container */}
        {hasMedia && (
          <div className={`w-full ${isLandscape ? "flex-1" : "max-w-md"} aspect-video relative t1-fade-in`}>
            {renderMedia()}
          </div>
        )}

        {/* Narrative Content Text Block */}
        <div className={`${textBlockWidth} space-y-4`}>
          <div className="space-y-2">
            {!hasMedia && content.icon && (
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-[var(--BACKGROUND_SECONDARY)] text-[var(--ACCENT_PRIMARY)] border border-[var(--BORDER_PRIMARY)] shadow-inner t1-fade-in">
                  <IconComponent className={isPC ? "w-10 h-10" : "w-8 h-8"} />
                </div>
              </div>
            )}

            <h2 className={`${titleSize} t1-slide-up t1-delay-100`}>
              {content.title}
            </h2>
          </div>

          <p className={`${bodySize} t1-slide-up t1-delay-200`}>
            {content.body}
          </p>
        </div>
      </div>
    </div>
  );
};
