/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react";
import { Cpu, BookOpen, Layers, Activity, Sparkles, type LucideIcon } from "lucide-react";
import { T3ComparisonContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

const IconMap: Record<string, LucideIcon> = {
  Cpu,
  BookOpen,
  Layers,
  Activity,
  Sparkles
};

export interface T3ComparisonRendererProps {
  content: T3ComparisonContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

export const T3ComparisonRenderer: React.FC<T3ComparisonRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const [leftImageError, setLeftImageError] = useState(false);
  const [rightImageError, setRightImageError] = useState(false);

  const isPC = viewportSize === "pc";
  const isTablet = viewportSize === "tablet";
  const isLandscape = viewportSize !== "mobile";
  const LeftIcon = content.leftIcon && IconMap[content.leftIcon];
  const RightIcon = content.rightIcon && IconMap[content.rightIcon];

  const containerPadding = getTemplateViewportPadding(viewportSize, "p-2.5");
  const contentMaxWidth = isPC ? "max-w-7xl" : isTablet ? "max-w-5xl" : "max-w-4xl";
  const titleSize = isPC
    ? "text-3xl font-extrabold font-display leading-tight tracking-tight"
    : isTablet
    ? "text-2xl font-extrabold font-display leading-tight tracking-tight"
    : "text-lg font-extrabold font-display leading-tight tracking-tight";
  const columnGap = isPC ? "gap-8" : isTablet ? "gap-6" : "gap-4";
  const cardPadding = isPC ? "p-7" : isTablet ? "p-5" : "p-4";
  const columnHeaderSize = isPC ? "text-base" : isTablet ? "text-sm" : "text-sm";
  const columnBodySize = isPC ? "text-base" : isTablet ? "text-sm" : "text-xs";
  const iconSize = isPC ? "w-10 h-10" : isTablet ? "w-8 h-8" : "w-7 h-7";

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes t3FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes t3SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .t3-fade-in {
          opacity: 0;
          animation: t3FadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t3-slide-up {
          opacity: 0;
          animation: t3SlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t3-delay-100 { animation-delay: 100ms; }
        .t3-delay-200 { animation-delay: 200ms; }
        .t3-delay-300 { animation-delay: 350ms; }
        @media (prefers-reduced-motion: reduce) {
          .t3-fade-in, .t3-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className={`w-full ${contentMaxWidth} mx-auto flex-1 flex flex-col justify-center`}>
        {/* Header */}
        <div className="mb-4 md:mb-6 select-none text-center">
          <h2 className={`${titleSize} t3-slide-up`}>
            {content.title}
          </h2>
        </div>

        {/* Symmetrical Columns Grid */}
        <div className={`grid ${columnGap} ${isLandscape ? "grid-cols-2" : "grid-cols-1"}`}>
          {/* Left Column */}
          <div className={`flex flex-col h-full ${cardPadding} rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm t3-slide-up t3-delay-100`}>
            {content.leftMediaUrl && !leftImageError ? (
              <div className="w-full aspect-video rounded-lg overflow-hidden border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)] mb-4 shrink-0 relative">
                <img
                  src={content.leftMediaUrl}
                  alt={content.leftMediaAlt || content.leftHeader}
                  onError={() => setLeftImageError(true)}
                  className="w-full h-full object-cover"
                />
                {content.leftMediaCaption && (
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 text-white text-[9px] font-bold rounded uppercase select-none">
                    {content.leftMediaCaption}
                  </span>
                )}
              </div>
            ) : LeftIcon ? (
              <div className="flex justify-center mb-3 text-[var(--ACCENT_PRIMARY)]">
                <LeftIcon className={iconSize} />
              </div>
            ) : null}
            <h4 className={`${columnHeaderSize} font-bold uppercase tracking-wider mb-2 text-[var(--ACCENT_PRIMARY)] border-b border-[var(--BORDER_PRIMARY)] pb-1.5`}>
              {content.leftHeader}
            </h4>
            <p className={`${columnBodySize} leading-relaxed text-[var(--TEXT_SECONDARY)] flex-1`}>
              {content.leftBody}
            </p>
          </div>

          {/* Right Column */}
          <div className={`flex flex-col h-full ${cardPadding} rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm t3-slide-up t3-delay-200`}>
            {content.rightMediaUrl && !rightImageError ? (
              <div className="w-full aspect-video rounded-lg overflow-hidden border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_SECONDARY)] mb-4 shrink-0 relative">
                <img
                  src={content.rightMediaUrl}
                  alt={content.rightMediaAlt || content.rightHeader}
                  onError={() => setRightImageError(true)}
                  className="w-full h-full object-cover"
                />
                {content.rightMediaCaption && (
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 text-white text-[9px] font-bold rounded uppercase select-none">
                    {content.rightMediaCaption}
                  </span>
                )}
              </div>
            ) : RightIcon ? (
              <div className="flex justify-center mb-3 text-[var(--ACCENT_PRIMARY)]">
                <RightIcon className={iconSize} />
              </div>
            ) : null}
            <h4 className={`${columnHeaderSize} font-bold uppercase tracking-wider mb-2 text-[var(--ACCENT_PRIMARY)] border-b border-[var(--BORDER_PRIMARY)] pb-1.5`}>
              {content.rightHeader}
            </h4>
            <p className={`${columnBodySize} leading-relaxed text-[var(--TEXT_SECONDARY)] flex-1`}>
              {content.rightBody}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
