import { ThemePreset } from "./theme-types";

export const ThemeRegistry: Record<string, ThemePreset> = {
  "corporate-dark": {
    id: "corporate-dark",
    name: "Dark",
    description: "Dark preview mode with deep sapphire surfaces and bright training content contrast.",
    background: {
      type: "gradient",
      solidBg: "#090e1a",
      gradientBg: "linear-gradient(135deg, #090e1a 0%, #152033 100%)",
      glassBg: "radial-gradient(circle at center, #111a2e 0%, #050a14 100%)",
      patternBg: "#090e1a",
      patternType: "grid"
    },
    tokens: {
      BACKGROUND_PRIMARY: "#090e1a",
      BACKGROUND_SECONDARY: "#0c1322",
      BACKGROUND_CARD: "#121b2d",
      TEXT_PRIMARY: "#f9fafb",
      TEXT_SECONDARY: "#9ca3af",
      TEXT_ITALIC: "#60a5fa",
      ACCENT_PRIMARY: "#3b82f6",
      BORDER_PRIMARY: "#1e293b",
      BORDER_CARD: "#223147",
      SHADOW_PRIMARY: "rgba(0, 0, 0, 0.55)",
      SUCCESS: "#10b981",
      WARNING: "#f59e0b",
      ERROR: "#ef4444"
    },
    previewMetadata: {
      isDark: true,
      brandLabel: "DARK"
    }
  },
  "corporate-light": {
    id: "corporate-light",
    name: "Light",
    description: "Light preview mode with clean surfaces and readable slate text.",
    background: {
      type: "solid",
      solidBg: "#f8fafc",
      gradientBg: "linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)",
      glassBg: "radial-gradient(circle at center, #ffffff 0%, #e2e8f0 100%)",
      patternBg: "#f8fafc",
      patternType: "grid"
    },
    tokens: {
      BACKGROUND_PRIMARY: "#f8fafc",
      BACKGROUND_SECONDARY: "#f1f5f9",
      BACKGROUND_CARD: "#ffffff",
      TEXT_PRIMARY: "#0f172a",
      TEXT_SECONDARY: "#475569",
      TEXT_ITALIC: "#2563eb",
      ACCENT_PRIMARY: "#2563eb",
      BORDER_PRIMARY: "#cbd5e1",
      BORDER_CARD: "#cbd5e1",
      SHADOW_PRIMARY: "rgba(15, 23, 42, 0.05)",
      SUCCESS: "#10b981",
      WARNING: "#d97706",
      ERROR: "#dc2626"
    },
    previewMetadata: {
      isDark: false,
      brandLabel: "LIGHT"
    }
  }
};
