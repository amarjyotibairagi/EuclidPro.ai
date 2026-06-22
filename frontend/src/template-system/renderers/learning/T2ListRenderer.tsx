import React from "react";
import {
  Cpu, 
  BookOpen, 
  Layers, 
  Activity, 
  Sparkles, 
  CheckCircle, 
  HelpCircle, 
  Info, 
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  type LucideIcon
} from "lucide-react";
import { T2ListContent } from "../../types";
import { getTemplateViewportPadding } from "../templateViewportPadding";

const IconMap: Record<string, LucideIcon> = {
  Cpu,
  BookOpen,
  Layers,
  Activity,
  Sparkles,
  CheckCircle,
  HelpCircle,
  Info,
  AlertCircle,
  ArrowRight
};

export interface T2ListRendererProps {
  content: T2ListContent;
  viewportSize: "mobile" | "tablet" | "pc";
  className?: string;
}

/**
 * T2ListRenderer
 * 
 * Reusable production learning template renderer for the T2 List template.
 * Presents multiple related items of equal structural weight in a grid or stack.
 * 
 * Architecture rules:
 * - Theme-token driven styling (uses var(--BACKGROUND_PRIMARY), var(--BACKGROUND_CARD), etc.)
 * - Adaptive layout density based on item count (1-2 spacious, 3-6 standard, 7-8 compact, 9-10 dense)
 * - Safe text wrapping, no horizontal scroll, caps at hard limit (10 items)
 * - Responsive single column (mobile) vs dual column grid (tablet/pc for 3+ items)
 * - Local staggered entry animations respecting prefers-reduced-motion
 */
export const T2ListRenderer: React.FC<T2ListRendererProps> = ({
  content,
  viewportSize,
  className = ""
}) => {
  const items = content.items || [];
  const count = items.length;
  const isPC = viewportSize === "pc";
  const isTablet = viewportSize === "tablet";
  const isLandscape = viewportSize !== "mobile";

  // Hard limit enforcement: T2 List capacity caps at 10 items
  if (count > 10) {
    return (
      <div className={`w-full h-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-[var(--ERROR)] bg-red-500/5 text-red-500 rounded-xl select-none ${className}`}>
        <ShieldAlert className="w-12 h-12 mb-3 text-red-500 animate-bounce" />
        <span className="text-xs font-bold uppercase tracking-wider">Validation Error: Item Limit Exceeded</span>
        <span className="text-[10px] text-slate-500 mt-1.5 text-center max-w-md">
          T2 List template has a hard capacity limit of 10 items. Received {count} items. Please reduce the items count to preserve layout integrity.
        </span>
      </div>
    );
  }

  const containerPadding = getTemplateViewportPadding(viewportSize, "pt-6 px-2.5 pb-3");
  const contentMaxWidth = isPC ? "max-w-7xl" : isTablet ? "max-w-5xl" : "max-w-4xl";
  const titleSize = isPC
    ? "text-3xl font-extrabold font-display leading-tight tracking-tight"
    : isTablet
    ? "text-2xl font-extrabold font-display leading-tight tracking-tight"
    : "text-lg font-extrabold font-display leading-tight tracking-tight";
  const introSize = isPC ? "text-base" : isTablet ? "text-sm" : "text-xs";

  // Determine density sizing based on item count and viewport
  let cardPadding = "p-4";
  let cardGap = "gap-3";
  let itemTitleSize = "text-xs";
  let itemBodySize = "text-[10px]";
  let iconSize = "w-5 h-5";

  if (isPC) {
    if (count <= 2) {
      cardPadding = "p-8"; cardGap = "gap-6"; itemTitleSize = "text-lg"; itemBodySize = "text-base"; iconSize = "w-7 h-7";
    } else if (count <= 4) {
      cardPadding = "p-6"; cardGap = "gap-4"; itemTitleSize = "text-base"; itemBodySize = "text-sm"; iconSize = "w-6 h-6";
    } else if (count <= 6) {
      cardPadding = "p-5"; cardGap = "gap-3.5"; itemTitleSize = "text-sm"; itemBodySize = "text-sm"; iconSize = "w-5 h-5";
    } else if (count <= 8) {
      cardPadding = "p-4"; cardGap = "gap-3"; itemTitleSize = "text-sm"; itemBodySize = "text-xs"; iconSize = "w-5 h-5";
    } else {
      cardPadding = "p-3"; cardGap = "gap-2.5"; itemTitleSize = "text-xs"; itemBodySize = "text-xs"; iconSize = "w-4 h-4";
    }
  } else if (isTablet) {
    if (count <= 2) {
      cardPadding = "p-6"; cardGap = "gap-4"; itemTitleSize = "text-base"; itemBodySize = "text-sm"; iconSize = "w-6 h-6";
    } else if (count <= 4) {
      cardPadding = "p-4"; cardGap = "gap-3"; itemTitleSize = "text-sm"; itemBodySize = "text-sm"; iconSize = "w-5 h-5";
    } else if (count <= 6) {
      cardPadding = "p-4"; cardGap = "gap-3"; itemTitleSize = "text-sm"; itemBodySize = "text-xs"; iconSize = "w-5 h-5";
    } else if (count <= 8) {
      cardPadding = "p-3"; cardGap = "gap-2.5"; itemTitleSize = "text-xs"; itemBodySize = "text-xs"; iconSize = "w-4 h-4";
    } else {
      cardPadding = "p-2.5 px-3"; cardGap = "gap-2"; itemTitleSize = "text-xs"; itemBodySize = "text-[10px]"; iconSize = "w-4 h-4";
    }
  } else {
    // Mobile
    if (count <= 2) {
      cardPadding = "p-6"; cardGap = "gap-4"; itemTitleSize = "text-sm"; itemBodySize = "text-xs"; iconSize = "w-6 h-6";
    } else if (count <= 4) {
      cardPadding = "p-4"; cardGap = "gap-3"; itemTitleSize = "text-sm"; itemBodySize = "text-xs"; iconSize = "w-5 h-5";
    } else if (count <= 8) {
      cardPadding = "p-3"; cardGap = "gap-2.5"; itemTitleSize = "text-xs"; itemBodySize = "text-[10px]"; iconSize = "w-4 h-4";
    } else {
      cardPadding = "p-2.5 px-3"; cardGap = "gap-2"; itemTitleSize = "text-[11px]"; itemBodySize = "text-[10px]"; iconSize = "w-4 h-4";
    }
  }

  // Determine responsive grid columns layout: Mobile is single column; Tablet/PC is double column for 3+ items
  const gridColsClass = isLandscape && count >= 3 ? "grid-cols-2" : "grid-cols-1";
  const getCardPlacementClass = (idx: number) => {
    if (!isLandscape) return "";
    if (count === 1) return "justify-self-center w-full max-w-xl";
    if (count >= 3 && count % 2 === 1 && idx === count - 1) {
      return "col-span-2 justify-self-center w-full max-w-lg";
    }
    return "";
  };
  const cardAlignmentClass = count <= 4 ? "items-center" : "items-start";
  const contentAlignmentClass = count <= 4 ? "text-center" : "text-left";

  return (
    <div className={`w-full min-h-full flex flex-col justify-between ${containerPadding} bg-[var(--BACKGROUND_PRIMARY)] text-[var(--TEXT_PRIMARY)] transition-colors duration-300 ${className}`}>
      {/* Scoped staggered entry animation keyframes injected locally */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes t2FadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes t2SlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .t2-fade-in {
          opacity: 0;
          animation: t2FadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t2-slide-up {
          opacity: 0;
          animation: t2SlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t2-delay-100 { animation-delay: 100ms; }
        .t2-delay-200 { animation-delay: 200ms; }
        ${items.map((_, i) => `
          .t2-item-delay-${i} {
            animation-delay: ${250 + (i * 60)}ms;
          }
        `).join("\n")}
        @media (prefers-reduced-motion: reduce) {
          .t2-fade-in, .t2-slide-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}} />

      <div className={`w-full ${contentMaxWidth} mx-auto flex-1 flex flex-col justify-start`}>
        {/* Title and Intro Text header section */}
        <div className="space-y-2 mb-4 md:mb-6 select-none">
          <h2 className={`${titleSize} t2-slide-up`}>
            {content.title}
          </h2>
          {content.introText && (
            <p className={`${introSize} leading-relaxed text-[var(--TEXT_SECONDARY)] t2-slide-up t2-delay-100`}>
              {content.introText}
            </p>
          )}
        </div>

        {/* Dynamic Items list/grid */}
        <div className={`grid ${gridColsClass} ${cardGap} flex-1 content-center items-stretch`}>
          {items.map((item, idx) => {
            const ItemIcon = item.icon && IconMap[item.icon];
            return (
              <div 
                key={item.id || idx}
                className={`flex ${cardAlignmentClass} ${cardGap} ${cardPadding} ${getCardPlacementClass(idx)} rounded-xl border border-[var(--BORDER_PRIMARY)] bg-[var(--BACKGROUND_CARD)] shadow-sm hover:shadow transition-shadow duration-200 t2-slide-up t2-item-delay-${idx}`}
              >
                {ItemIcon && (
                  <div className={`shrink-0 p-1.5 rounded-lg bg-[var(--BACKGROUND_SECONDARY)] text-[var(--ACCENT_PRIMARY)] border border-[var(--BORDER_PRIMARY)]`}>
                    <ItemIcon className={iconSize} />
                  </div>
                )}
                <div className={`flex-1 space-y-1 overflow-hidden ${contentAlignmentClass}`}>
                  {item.title && (
                    <h4 className={`font-bold leading-tight ${itemTitleSize}`}>
                      {item.title}
                    </h4>
                  )}
                  <p className={`leading-relaxed text-[var(--TEXT_SECONDARY)] ${itemBodySize}`}>
                    {item.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
