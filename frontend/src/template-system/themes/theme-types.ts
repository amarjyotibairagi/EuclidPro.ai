import { ThemeTokenRequirement } from "../types";

export type BackgroundType = "solid" | "gradient" | "glass" | "pattern";

export interface BackgroundConfig {
  type: BackgroundType;
  solidBg: string;          // e.g. "#111827"
  gradientBg: string;       // e.g. "linear-gradient(135deg, #111827 0%, #1f2937 100%)"
  glassBg: string;          // Ambient glowing backdrop for glass cards
  patternBg: string;        // Base background beneath repeating pattern
  patternType?: "dots" | "grid"; // Type of pattern overlay
}

export type BackgroundArtifactStyle =
  | "none"
  | "leaves"
  | "autumn"
  | "abstract"
  | "corporate"
  | "modern";

export interface BackgroundArtifact {
  id: BackgroundArtifactStyle;
  name: string;
  description?: string;
  portraitVariant: () => React.ReactNode;
  landscapeVariant: () => React.ReactNode;
}

export type ThemeTokensConfig = Record<ThemeTokenRequirement, string>;

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  background: BackgroundConfig;
  tokens: ThemeTokensConfig;
  previewMetadata?: {
    isDark: boolean;
    brandLabel?: string;
  };
}
