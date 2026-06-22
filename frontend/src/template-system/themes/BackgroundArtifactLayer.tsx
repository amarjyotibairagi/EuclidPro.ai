import React from "react";
import { ArtifactRegistry } from "./artifact-registry";
import { BackgroundArtifactStyle } from "./theme-types";

export interface BackgroundArtifactLayerProps {
  styleId: BackgroundArtifactStyle;
  viewportSize: "mobile" | "tablet" | "pc";
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  opacity?: number;
  className?: string;
}

/**
 * BackgroundArtifactLayer
 *
 * Programmatic vector decorative layer rendered absolutely behind slide templates.
 * Auto-detects portrait/landscape orientations and injects standard design tokens.
 */
export const BackgroundArtifactLayer: React.FC<BackgroundArtifactLayerProps> = ({
  styleId,
  viewportSize,
  primaryColor = "currentColor",
  secondaryColor = "currentColor",
  accentColor = "currentColor",
  opacity = 0.12,
  className = ""
}) => {
  const artifact = ArtifactRegistry[styleId];
  if (!artifact || styleId === "none") {
    return null;
  }

  const isPortrait = viewportSize === "mobile";

  // Build the local inline styles to override custom artifact variables
  const artifactVars = {
    "--ARTIFACT_PRIMARY": primaryColor,
    "--ARTIFACT_SECONDARY": secondaryColor,
    "--ARTIFACT_ACCENT": accentColor,
    "--ARTIFACT_OPACITY": String(opacity)
  } as React.CSSProperties;

  const renderedSvg = isPortrait ? artifact.portraitVariant() : artifact.landscapeVariant();

  return (
    <div
      className={`absolute inset-0 pointer-events-none select-none overflow-hidden z-0 ${className}`}
      style={artifactVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Inject custom CSS keyframes for subtle design motion */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes artifactSway {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(1.5deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes artifactFloat {
          0% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(5px); }
          100% { transform: translateY(0px) translateX(0px); }
        }
        .artifact-animate-sway {
          transform-origin: center bottom;
          animation: artifactSway 8s ease-in-out infinite;
        }
        .artifact-animate-float {
          animation: artifactFloat 12s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .artifact-animate-sway,
          .artifact-animate-float {
            animation: none !important;
            transform: none !important;
          }
        }
      ` }} />

      {/* Attach animations based on design selection */}
      <div className={`w-full h-full relative ${styleId === "leaves" || styleId === "autumn"
        ? "artifact-animate-sway"
        : "artifact-animate-float"
        }`}>
        {renderedSvg}
      </div>
    </div>
  );
};
