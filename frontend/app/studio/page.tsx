"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  PlusCircle,
  Edit,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  FileText,
  User,
  Search,
  Command,
  X,
  Play,
  ChevronDown,
  Cpu,
  Layers,
  Sparkles,
  Palette,
  Settings,
  Leaf,
  Waves,
  Boxes,
  EyeOff,
  Maximize2
} from "lucide-react";
import ToastContainer from "../../src/components/app-shell/ToastContainer";
import { getCookie } from "../../src/lib/devAuth";
import { useToastQueue } from "../../src/hooks/useToastQueue";
import { normalizeModuleRole } from "../../src/utils/modulePermissions";
import {
  getLearningTemplates,
  getInteractionTemplates,
  getTemplateById,
  getInteractionById,
  T1SingleFocusRenderer,
  T1SingleFocusContent,
  T2ListRenderer,
  T2ListContent,
  T3ComparisonRenderer,
  T3ComparisonContent,
  T4ProcessRenderer,
  T4ProcessContent,
  T5VisualFocusRenderer,
  T5VisualFocusContent,
  T6ApplicationRenderer,
  T6ApplicationContent,
  IT1SelectionRenderer,
  IT1SelectionContent,
  IT2MatchingRenderer,
  IT2MatchingContent,
  IT3OrderingRenderer,
  IT3OrderingContent,
  IT4ScenarioDecisionRenderer,
  IT4ScenarioDecisionContent,
  type TemplatePreviewItem,
  ThemeRegistry,
  BackgroundType,
  BackgroundArtifactStyle,
  BackgroundArtifactLayer
} from "../../src/template-system";
import { submitFabricationRequest } from "../../src/lib/fabrication-api";
import {
  initiateSlideBlueprintGeneration,
  getSlideBlueprintDetail,
  approveSlideBlueprintStub,
  rejectSlideBlueprintStub,
  initiateSlideRuntime,
  getSlideRuntimeDetail,
  type SlideRuntimeContent,
  type SlideRuntimeImageIntent,
  type SlideRuntimeProgress
} from "../../src/lib/slide-orchestrator-api";
import { SlideBlueprintStatus, SlideBlueprintItem, Importance, SlideBlueprintDetail } from "../../src/types/slideBlueprint";
import { Loader2, Trash2, Plus, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import type { IntakeFormInput, ModuleBlueprint, ModuleBlueprintCoverage, ModuleBlueprintTopic } from "../../src/types/fabrication";
import GeneratingStep from "../../src/components/studio/GeneratingStep";

type ViewportSize = "mobile" | "tablet" | "pc";

type PaletteConfig = {
  primary: string;
  secondary: string;
  heading: string;
  text: string;
  background: string;
  bgType: "solid" | "gradient";
  bgStart: string;
  bgEnd: string;
  border: string;
  card: string;
};

type PaletteColorKey = Exclude<keyof PaletteConfig, "bgType">;

type ModuleDraft = {
  moduleId: string;
  title: string;
  learningObjective: string;
  estimatedMinutes: number;
  purpose?: string;
  priority?: ModuleBlueprintTopic["priority"];
  mandatoryCoverageRefs: string[];
};

type StudioBlueprint = ModuleBlueprint & {
  blueprintId?: string;
};

type GeneratedSlide = Omit<SlideBlueprintItem, "content" | "imageIntent"> & {
  content: SlideRuntimeContent;
  imageIntent: SlideRuntimeImageIntent[];
  mediaUrl?: string;
};

const SLIDE_GENERATION_TIMEOUT_MS = 600_000;
const STUDIO_DRAFT_SESSION_KEY = "euclid_studio_active_draft_v1";

type StudioDraftSnapshot = {
  savedAt: number;
  introStage: "animating" | "interactive" | "exiting-cards" | "exiting-rect" | "exiting-bg" | "complete";
  sidebarMode: "main" | "templates";
  genStage: "templates" | "details" | "modules" | "slides" | "runtimes";
  isCourseDetailsEnabled: boolean;
  isSidebarCollapsed: boolean;
  isGeneratingBlueprint: boolean;
  isGeneratingSlides: boolean;
  isCompilingRuntime: boolean;
  selectedThemeId: string;
  selectedPaletteId: string;
  selectedBgStyle: BackgroundArtifactStyle;
  selectedBgStyleType: BackgroundType;
  customPalettes: Record<string, PaletteConfig>;
  activeViewerTemplate: string;
  sidebarTemplateCategory: "learning" | "interaction";
  viewportSize: "mobile" | "tablet" | "pc";
  blueprint: StudioBlueprint | null;
  modulesDraft: ModuleDraft[];
  generatedSlides: GeneratedSlide[];
  selectedModuleId: string | null;
  selectedSlideId: string | null;
  generationRequestId: string | null;
  slideBlueprintId: string | null;
  slideBlueprintStatus: SlideBlueprintStatus | null;
  slideBlueprintProgress: NonNullable<SlideBlueprintDetail["progress"]> | null;
  editedSlideIds: string[];
  slideGenerationStartedAt: number | null;
  slideRuntimeId: string | null;
  slideRuntimeProgress: SlideRuntimeProgress;
  courseName: string;
  targetAudience: string;
  industrySector: string;
  jurisdictionLocation: string;
  operationalArea: string;
  complexityLevel: "Basic" | "Intermediate" | "Advanced";
  creatorInstructions: string;
  referenceMaterial: string;
  trainingObjective: string;
  desiredDuration: number | "";
};

const isTemplateItem = (item: unknown): item is TemplatePreviewItem =>
  typeof item === "object" && item !== null && !Array.isArray(item);

const previewItems = (items: TemplatePreviewItem[] | undefined): TemplatePreviewItem[] =>
  Array.isArray(items) ? items.filter(isTemplateItem) : [];

const itemText = (item: TemplatePreviewItem, key: string, fallback = "") =>
  typeof item[key] === "string" ? item[key] : fallback;

const itemBool = (item: TemplatePreviewItem, key: string, fallback = false) =>
  typeof item[key] === "boolean" ? item[key] : fallback;

const itemNumber = (item: TemplatePreviewItem, key: string, fallback: number) =>
  typeof item[key] === "number" ? item[key] : fallback;

const templatesData = [
  {
    id: "microlearning",
    title: "Standard Microlearning",
    category: "Microlearning",
    desc: "Short-form content focused on a single learning objective.",
    duration: "10-15 mins",
    difficulty: "Beginner",
    tags: ["Mobile First", "Bite-sized", "SCORM"],
    outline: [
      "Introduction & Concept Hook",
      "Core Explanation Video",
      "Scenario Challenge",
      "Key Takeaway Cards",
      "Single Question Check"
    ]
  },
  {
    id: "compliance",
    title: "Compliance Course",
    category: "Compliance",
    desc: "Structured template with mandatory quizzes and certification rules.",
    duration: "45 mins",
    difficulty: "Intermediate",
    tags: ["Required", "Certifications", "Timed Quizzes"],
    outline: [
      "Regulatory Context & Policies",
      "Risk Identification Scenarios",
      "Interactive Decision Simulation",
      "Final Compliance Exam",
      "Certificate Generation & Exit"
    ]
  },
  {
    id: "workshop",
    title: "Interactive Workshop",
    category: "Interactive",
    desc: "Scenario-based simulation with roleplay exercises.",
    duration: "30 mins",
    difficulty: "Advanced",
    tags: ["Gamified", "Roleplay", "Branching Paths"],
    outline: [
      "Icebreaker & Interactive Poll",
      "Scenario 1: Customer Negotiations",
      "Branching Assessment Phase",
      "Scenario 2: Conflict Resolution",
      "Peer Review & Takeaways"
    ]
  },
  {
    id: "assessment",
    title: "Assessment Prep",
    category: "Assessment",
    desc: "Pre-tests and post-tests to evaluate learner capabilities.",
    duration: "20 mins",
    difficulty: "Beginner",
    tags: ["Diagnostic", "Adaptive", "Analytics Enabled"],
    outline: [
      "Diagnostic Assessment (Pre-Test)",
      "Targeted Learning Paths",
      "Adaptive Review Questions",
      "Final Knowledge Check (Post-Test)",
      "Capability Analytics Report"
    ]
  }
];

export default function StudioPage() {
  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("Development User");
  const [introStage, setIntroStage] = useState<"animating" | "interactive" | "exiting-cards" | "exiting-rect" | "exiting-bg" | "complete">("animating");
  const [, setActiveTab] = useState<string>("templates");
  const [isLighterBg, setIsLighterBg] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { toasts, showToast, dismissToast } = useToastQueue();

  // Theme preview systems
  const [selectedThemeId, setSelectedThemeId] = useState<string>("corporate-light");
  const [selectedPaletteId, setSelectedPaletteId] = useState<string>("blue");
  const [selectedBgStyle, setSelectedBgStyle] = useState<BackgroundArtifactStyle>("none");
  const [selectedBgStyleType, setSelectedBgStyleType] = useState<BackgroundType>("solid");

  // Palette settings panel states
  const [editingPaletteId, setEditingPaletteId] = useState<string | null>(null);
  const [customPalettes, setCustomPalettes] = useState<Record<string, PaletteConfig>>({
    blue: { primary: "#3b82f6", secondary: "#1d4ed8", heading: "#f9fafb", text: "#9ca3af", background: "#0b0f19", bgType: "solid", bgStart: "#0b0f19", bgEnd: "#1e293b", border: "#374151", card: "#1f2937" },
    teal: { primary: "#14b8a6", secondary: "#0f766e", heading: "#f9fafb", text: "#a9d7df", background: "#062c33", bgType: "solid", bgStart: "#062c33", bgEnd: "#115e59", border: "#115e59", card: "#112229" },
    green: { primary: "#10b981", secondary: "#047857", heading: "#f9fafb", text: "#a7f3d0", background: "#022c22", bgType: "solid", bgStart: "#022c22", bgEnd: "#065f46", border: "#065f46", card: "#061f1c" },
    orange: { primary: "#f97316", secondary: "#c2410c", heading: "#ffffff", text: "#fed7aa", background: "#1c0d02", bgType: "solid", bgStart: "#1c0d02", bgEnd: "#7c2d12", border: "#7c2d12", card: "#271203" },
    purple: { primary: "#a855f7", secondary: "#7e22ce", heading: "#ffffff", text: "#e9d5ff", background: "#120224", bgType: "solid", bgStart: "#120224", bgEnd: "#581c87", border: "#581c87", card: "#1e053a" },
    gold: { primary: "#eab308", secondary: "#ca8a04", heading: "#ffffff", text: "#fef08a", background: "#1c1602", bgType: "solid", bgStart: "#1c1602", bgEnd: "#713f12", border: "#713f12", card: "#2d1f03" },
    navy: { primary: "#d4af37", secondary: "#2a6f80", heading: "#ffffff", text: "#e2e8f0", background: "#0f172a", bgType: "solid", bgStart: "#0f172a", bgEnd: "#1e293b", border: "#334155", card: "#1e293b" },
    slate: { primary: "#ef4444", secondary: "#b91c1c", heading: "#ffffff", text: "#cbd5e1", background: "#18181b", bgType: "solid", bgStart: "#18181b", bgEnd: "#27272a", border: "#27272a", card: "#27272a" },
    sage: { primary: "#10b981", secondary: "#065f46", heading: "#ffffff", text: "#ecfdf5", background: "#064e3b", bgType: "solid", bgStart: "#064e3b", bgEnd: "#022c22", border: "#047857", card: "#022c22" },
    crimson: { primary: "#fda4af", secondary: "#f43f5e", heading: "#ffffff", text: "#ffe4e6", background: "#4c0519", bgType: "solid", bgStart: "#4c0519", bgEnd: "#1e010a", border: "#9f1239", card: "#1e010a" }
  });

  // Escape key closes the customizer popover
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditingPaletteId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeTheme = ThemeRegistry[selectedThemeId] || ThemeRegistry["corporate-dark"];
  const isThemePresetDark = activeTheme.previewMetadata?.isDark ?? true;

  // Get customized palette values from customPalettes state
  const activePaletteConfig = customPalettes[selectedPaletteId] || {
    primary: "#3b82f6",
    secondary: "#1d4ed8",
    heading: "#f9fafb",
    text: "#9ca3af",
    background: "#0b0f19",
    bgType: "solid",
    bgStart: "#0b0f19",
    bgEnd: "#1e293b",
    border: "#374151",
    card: "#1f2937"
  };

  // Resolve contrast-safe default values if theme is light (to preserve light theme preset rendering)
  const resolvedHeading = !isThemePresetDark && (activePaletteConfig.heading === "#f9fafb" || activePaletteConfig.heading === "#ffffff")
    ? "#0f172a"
    : activePaletteConfig.heading;

  const resolvedText = !isThemePresetDark && (activePaletteConfig.text === "#9ca3af" || activePaletteConfig.text === "#a9d7df" || activePaletteConfig.text === "#a7f3d0" || activePaletteConfig.text === "#fed7aa" || activePaletteConfig.text === "#e9d5ff" || activePaletteConfig.text === "#fef08a")
    ? "#475569"
    : activePaletteConfig.text;

  const resolvedBg = !isThemePresetDark && (activePaletteConfig.background === "#0b0f19" || activePaletteConfig.background === "#062c33" || activePaletteConfig.background === "#022c22" || activePaletteConfig.background === "#1c0d02" || activePaletteConfig.background === "#120224" || activePaletteConfig.background === "#1c1602")
    ? "#f8fafc"
    : activePaletteConfig.background;

  const resolvedCard = !isThemePresetDark && (activePaletteConfig.card === "#1f2937" || activePaletteConfig.card === "#112229" || activePaletteConfig.card === "#061f1c" || activePaletteConfig.card === "#271203" || activePaletteConfig.card === "#1e053a" || activePaletteConfig.card === "#2d1f03")
    ? "#ffffff"
    : activePaletteConfig.card;

  const resolvedBorder = !isThemePresetDark && (activePaletteConfig.border === "#374151" || activePaletteConfig.border === "#115e59" || activePaletteConfig.border === "#065f46" || activePaletteConfig.border === "#7c2d12" || activePaletteConfig.border === "#581c87" || activePaletteConfig.border === "#713f12")
    ? "#cbd5e1"
    : activePaletteConfig.border;

  // Base viewport background config (solid color or custom start/end gradient colors)
  let viewportBgStyle: React.CSSProperties = {};
  let viewportBgClass = "";

  if (selectedBgStyleType === "solid") {
    viewportBgStyle = { background: resolvedBg };
  } else if (selectedBgStyleType === "gradient") {
    const start = activePaletteConfig.bgStart || activePaletteConfig.background;
    const end = activePaletteConfig.bgEnd || activePaletteConfig.primary;
    viewportBgStyle = { background: `linear-gradient(135deg, ${start} 0%, ${end} 100%)` };
  } else if (selectedBgStyleType === "glass") {
    viewportBgStyle = {
      background: isThemePresetDark
        ? `radial-gradient(circle at 10% 20%, ${activePaletteConfig.primary}1a 0%, transparent 45%), radial-gradient(circle at 90% 80%, ${activePaletteConfig.secondary}1a 0%, transparent 45%), #060913`
        : `radial-gradient(circle at 10% 20%, ${activePaletteConfig.primary}0d 0%, transparent 45%), radial-gradient(circle at 90% 80%, ${activePaletteConfig.secondary}0d 0%, transparent 45%), #f8fafc`
    };
    viewportBgClass = "viewport-bg-glass";
  } else if (selectedBgStyleType === "pattern") {
    viewportBgStyle = {
      backgroundColor: resolvedBg,
      backgroundImage: isThemePresetDark
        ? "radial-gradient(rgba(255, 255, 255, 0.15) 1.2px, transparent 1.2px), radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)"
        : "radial-gradient(rgba(15, 48, 87, 0.1) 1.5px, transparent 1.5px), radial-gradient(rgba(15, 48, 87, 0.04) 1px, transparent 1px)",
      backgroundSize: "24px 24px, 12px 12px",
      backgroundPosition: "0 0, 12px 12px"
    };
  }

  // Build the dynamic theme tokens. Templates are background transparent to let our layer shine
  const cssVariables = {
    "--BACKGROUND_PRIMARY": "transparent",
    "--BACKGROUND_SECONDARY": resolvedBg,
    "--BACKGROUND_CARD": (selectedBgStyleType === "glass")
      ? (isThemePresetDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.65)")
      : resolvedCard,
    "--TEXT_PRIMARY": resolvedHeading,
    "--TEXT_SECONDARY": resolvedText,
    "--TEXT_ITALIC": activeTheme.tokens.TEXT_ITALIC || resolvedText,
    "--BORDER_PRIMARY": resolvedBorder,
    "--BORDER_CARD": (selectedBgStyleType === "glass")
      ? (isThemePresetDark ? "rgba(255, 255, 255, 0.15)" : "rgba(255, 255, 255, 0.3)")
      : resolvedBorder,
    "--ACCENT_PRIMARY": activePaletteConfig.primary,
    "--ACCENT_SECONDARY": activePaletteConfig.secondary,
    "--SHADOW_PRIMARY": activeTheme.tokens.SHADOW_PRIMARY,
    "--SUCCESS": activeTheme.tokens.SUCCESS,
    "--WARNING": activeTheme.tokens.WARNING,
    "--ERROR": activeTheme.tokens.ERROR,
  } as React.CSSProperties;

  useEffect(() => {
    const activePreset = ThemeRegistry[selectedThemeId];
    if (activePreset) {
      const timer = window.setTimeout(() => setSelectedBgStyleType(activePreset.background.type), 0);
      return () => window.clearTimeout(timer);
    }
  }, [selectedThemeId]);

  // New Overhaul States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory] = useState("all");
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<(typeof templatesData)[number] | null>(null);
  const [generatingCourse, setGeneratingCourse] = useState<string | null>(null);
  const [generationStep, setGenerationStep] = useState(0);

  const [sidebarMode, setSidebarMode] = useState<"main" | "templates">("main");
  const activePalette = selectedPaletteId;
  const [activeViewerTemplate, setActiveViewerTemplate] = useState<string>("T1");
  const [sidebarTemplateCategory, setSidebarTemplateCategory] = useState<"learning" | "interaction">("learning");
  const [viewportSize, setViewportSize] = useState<"mobile" | "tablet" | "pc">("pc");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 500 });

  // AI Architect Integrated States
  const [genStage, setGenStage] = useState<"templates" | "details" | "modules" | "slides" | "runtimes">("templates");
  const [isCourseDetailsEnabled, setIsCourseDetailsEnabled] = useState(false);
  const [blueprint, setBlueprint] = useState<StudioBlueprint | null>(null);
  const [modulesDraft, setModulesDraft] = useState<ModuleDraft[]>([]);
  const [generatedSlides, setGeneratedSlides] = useState<GeneratedSlide[]>([]);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(null);
  const [isGeneratingBlueprint, setIsGeneratingBlueprint] = useState(false);
  const [isGeneratingSlides, setIsGeneratingSlides] = useState(false);
  const [generationRequestId, setGenerationRequestId] = useState<string | null>(null);

  // G3 Slide Runtime states
  const [isCompilingRuntime, setIsCompilingRuntime] = useState(false);
  const [slideRuntimeId, setSlideRuntimeId] = useState<string | null>(null);
  const [, setSlideRuntimeStatus] = useState<string | null>(null);
  const [slideRuntimeProgress, setSlideRuntimeProgress] = useState<SlideRuntimeProgress>(null);
  const [, setCompiledSlides] = useState<GeneratedSlide[]>([]);

  // Fullscreen Viewport Mode State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSize, setFullscreenSize] = useState<{ width: number; height: number } | null>(null);

  // Keyboard & Resize listeners for Fullscreen review modal
  useEffect(() => {
    if (!isFullscreen || typeof window === "undefined") {
      return;
    }

    const handleResize = () => {
      setFullscreenSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
        return;
      }

      const currentModuleSlides = generatedSlides.filter(s => s.moduleId === selectedModuleId);
      const currentIndex = currentModuleSlides.findIndex(s => s.slideId === selectedSlideId);
      if (currentIndex === -1) return;

      if (e.key === "ArrowLeft" && currentIndex > 0) {
        setSelectedSlideId(currentModuleSlides[currentIndex - 1].slideId);
      } else if (e.key === "ArrowRight" && currentIndex < currentModuleSlides.length - 1) {
        setSelectedSlideId(currentModuleSlides[currentIndex + 1].slideId);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    const animationFrame = window.requestAnimationFrame(handleResize);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen, generatedSlides, selectedModuleId, selectedSlideId]);

  // Slide Orchestration States
  const [slideBlueprintId, setSlideBlueprintId] = useState<string | null>(null);
  const [slideBlueprintStatus, setSlideBlueprintStatus] = useState<SlideBlueprintStatus | null>(null);
  const [, setGenerationCount] = useState<number>(1);
  const [, setElapsedTime] = useState<number>(0);
  const [pollIntervalActive, setPollIntervalActive] = useState<boolean>(false);
  const [editedSlideIds, setEditedSlideIds] = useState<Set<string>>(new Set());
  const [slideGenerationStartedAt, setSlideGenerationStartedAt] = useState<number | null>(null);
  const [slideBlueprintProgress, setSlideBlueprintProgress] = useState<NonNullable<SlideBlueprintDetail["progress"]> | null>(null);

  // Rejection Form States
  const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
  const [rejectionNotes, setRejectionNotes] = useState("");
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [isSubmittingRejection, setIsSubmittingRejection] = useState(false);
  const [isApprovedSuccess, setIsApprovedSuccess] = useState(false);

  // Form/Editor helpers
  const [focusedField, setFocusedField] = useState<string | null>(null);


  // V2 Course Details Form States
  const [courseName, setCourseName] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [industrySector, setIndustrySector] = useState("");
  const [jurisdictionLocation, setJurisdictionLocation] = useState("");
  const [operationalArea, setOperationalArea] = useState("");
  const [complexityLevel, setComplexityLevel] = useState<"Basic" | "Intermediate" | "Advanced">("Basic");
  const [creatorInstructions, setCreatorInstructions] = useState("");
  const [referenceMaterial, setReferenceMaterial] = useState("");

  // Optional Advanced Controls
  const [trainingObjective, setTrainingObjective] = useState("");
  const [desiredDuration, setDesiredDuration] = useState<number | "">("");

  // Form errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDraftHydrated, setIsDraftHydrated] = useState(false);

  const clearStudioDraftSession = () => {
    if (typeof window === "undefined") return;
    window.sessionStorage.removeItem(STUDIO_DRAFT_SESSION_KEY);
    window.localStorage.removeItem("euclid_modules_draft");
  };

  const resetStudioDraftState = () => {
    setBlueprint(null);
    setModulesDraft([]);
    setGeneratedSlides([]);
    setSelectedModuleId(null);
    setSelectedSlideId(null);
    setIsGeneratingBlueprint(false);
    setIsGeneratingSlides(false);
    setGenerationRequestId(null);
    setIsCompilingRuntime(false);
    setSlideRuntimeId(null);
    setSlideRuntimeStatus(null);
    setSlideRuntimeProgress(null);
    setCompiledSlides([]);
    setSlideBlueprintId(null);
    setSlideBlueprintStatus(null);
    setGenerationCount(1);
    setElapsedTime(0);
    setPollIntervalActive(false);
    setEditedSlideIds(new Set());
    setSlideGenerationStartedAt(null);
    setSlideBlueprintProgress(null);
    setIsApprovedSuccess(false);
    setCourseName("");
    setTargetAudience("");
    setIndustrySector("");
    setJurisdictionLocation("");
    setOperationalArea("");
    setComplexityLevel("Basic");
    setCreatorInstructions("");
    setReferenceMaterial("");
    setTrainingObjective("");
    setDesiredDuration("");
    setFormErrors({});
  };

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.queueMicrotask(() => {
      const params = new URLSearchParams(window.location.search);
      const shouldStartFresh = params.get("fresh") === "1";

      if (shouldStartFresh) {
        clearStudioDraftSession();
        params.delete("fresh");
        const nextSearch = params.toString();
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`
        );
        resetStudioDraftState();
        setIsDraftHydrated(true);
        return;
      }

      const rawSnapshot = window.sessionStorage.getItem(STUDIO_DRAFT_SESSION_KEY);
      if (!rawSnapshot) {
        setIsDraftHydrated(true);
        return;
      }

      try {
        const snapshot = JSON.parse(rawSnapshot) as Partial<StudioDraftSnapshot>;
        setIntroStage(snapshot.introStage || "complete");
        setSidebarMode(snapshot.sidebarMode || "main");
        setGenStage(snapshot.genStage || "templates");
        setIsCourseDetailsEnabled(!!snapshot.isCourseDetailsEnabled);
        setIsSidebarCollapsed(!!snapshot.isSidebarCollapsed);
        setSelectedThemeId(snapshot.selectedThemeId || "corporate-light");
        setSelectedPaletteId(snapshot.selectedPaletteId || "blue");
        setSelectedBgStyle(snapshot.selectedBgStyle || "none");
        setSelectedBgStyleType(snapshot.selectedBgStyleType || "solid");
        if (snapshot.customPalettes) {
          setCustomPalettes(snapshot.customPalettes);
        }
        setActiveViewerTemplate(snapshot.activeViewerTemplate || "T1");
        setSidebarTemplateCategory(snapshot.sidebarTemplateCategory || "learning");
        setViewportSize(snapshot.viewportSize || "pc");
        setBlueprint(snapshot.blueprint || null);
        setModulesDraft(snapshot.modulesDraft || []);
        setGeneratedSlides(snapshot.generatedSlides || []);
        setSelectedModuleId(snapshot.selectedModuleId || null);
        setSelectedSlideId(snapshot.selectedSlideId || null);
        setGenerationRequestId(snapshot.generationRequestId || null);
        setSlideBlueprintId(snapshot.slideBlueprintId || null);
        setSlideBlueprintStatus(snapshot.slideBlueprintStatus || null);
        setSlideBlueprintProgress(snapshot.slideBlueprintProgress || null);
        setEditedSlideIds(new Set(snapshot.editedSlideIds || []));
        setSlideGenerationStartedAt(snapshot.slideGenerationStartedAt || null);
        setSlideRuntimeId(snapshot.slideRuntimeId || null);
        setSlideRuntimeProgress(snapshot.slideRuntimeProgress || null);
        setCourseName(snapshot.courseName || "");
        setTargetAudience(snapshot.targetAudience || "");
        setIndustrySector(snapshot.industrySector || "");
        setJurisdictionLocation(snapshot.jurisdictionLocation || "");
        setOperationalArea(snapshot.operationalArea || "");
        setComplexityLevel(snapshot.complexityLevel || "Basic");
        setCreatorInstructions(snapshot.creatorInstructions || "");
        setReferenceMaterial(snapshot.referenceMaterial || "");
        setTrainingObjective(snapshot.trainingObjective || "");
        setDesiredDuration(snapshot.desiredDuration ?? "");

        const shouldResumeBlueprintPolling = !!snapshot.slideBlueprintId && snapshot.slideBlueprintStatus === "GENERATING";
        setIsGeneratingSlides(shouldResumeBlueprintPolling || !!snapshot.isGeneratingSlides);
        setPollIntervalActive(shouldResumeBlueprintPolling);

        const shouldResumeRuntimePolling = !!snapshot.slideRuntimeId && (snapshot.genStage === "runtimes" || !!snapshot.isCompilingRuntime);
        setIsCompilingRuntime(shouldResumeRuntimePolling);

        const shouldResumeModulePolling = !!snapshot.generationRequestId && !snapshot.blueprint && snapshot.genStage === "details";
        setIsGeneratingBlueprint(shouldResumeModulePolling || !!snapshot.isGeneratingBlueprint);
      } catch (err) {
        console.warn("[Studio] Failed to restore tab draft. Starting fresh.", err);
        clearStudioDraftSession();
      } finally {
        setIsDraftHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!isDraftHydrated || typeof window === "undefined") {
      return;
    }

    const hasMeaningfulDraft =
      isCourseDetailsEnabled ||
      Boolean(blueprint) ||
      modulesDraft.length > 0 ||
      generatedSlides.length > 0 ||
      Boolean(generationRequestId) ||
      Boolean(slideBlueprintId) ||
      Boolean(slideRuntimeId) ||
      courseName.trim().length > 0 ||
      targetAudience.trim().length > 0 ||
      industrySector.trim().length > 0 ||
      jurisdictionLocation.trim().length > 0 ||
      operationalArea.trim().length > 0 ||
      creatorInstructions.trim().length > 0 ||
      referenceMaterial.trim().length > 0 ||
      trainingObjective.trim().length > 0;

    if (!hasMeaningfulDraft) {
      window.sessionStorage.removeItem(STUDIO_DRAFT_SESSION_KEY);
      return;
    }

    const snapshot: StudioDraftSnapshot = {
      savedAt: Date.now(),
      introStage,
      sidebarMode,
      genStage,
      isCourseDetailsEnabled,
      isSidebarCollapsed,
      isGeneratingBlueprint,
      isGeneratingSlides,
      isCompilingRuntime,
      selectedThemeId,
      selectedPaletteId,
      selectedBgStyle,
      selectedBgStyleType,
      customPalettes,
      activeViewerTemplate,
      sidebarTemplateCategory,
      viewportSize,
      blueprint,
      modulesDraft,
      generatedSlides,
      selectedModuleId,
      selectedSlideId,
      generationRequestId,
      slideBlueprintId,
      slideBlueprintStatus,
      slideBlueprintProgress,
      editedSlideIds: Array.from(editedSlideIds),
      slideGenerationStartedAt,
      slideRuntimeId,
      slideRuntimeProgress,
      courseName,
      targetAudience,
      industrySector,
      jurisdictionLocation,
      operationalArea,
      complexityLevel,
      creatorInstructions,
      referenceMaterial,
      trainingObjective,
      desiredDuration,
    };

    window.sessionStorage.setItem(STUDIO_DRAFT_SESSION_KEY, JSON.stringify(snapshot));
  }, [
    isDraftHydrated,
    introStage,
    sidebarMode,
    genStage,
    isCourseDetailsEnabled,
    isSidebarCollapsed,
    isGeneratingBlueprint,
    isGeneratingSlides,
    isCompilingRuntime,
    selectedThemeId,
    selectedPaletteId,
    selectedBgStyle,
    selectedBgStyleType,
    customPalettes,
    activeViewerTemplate,
    sidebarTemplateCategory,
    viewportSize,
    blueprint,
    modulesDraft,
    generatedSlides,
    selectedModuleId,
    selectedSlideId,
    generationRequestId,
    slideBlueprintId,
    slideBlueprintStatus,
    slideBlueprintProgress,
    editedSlideIds,
    slideGenerationStartedAt,
    slideRuntimeId,
    slideRuntimeProgress,
    courseName,
    targetAudience,
    industrySector,
    jurisdictionLocation,
    operationalArea,
    complexityLevel,
    creatorInstructions,
    referenceMaterial,
    trainingObjective,
    desiredDuration,
  ]);

  const handleSelectionMade = () => {
    setIsCourseDetailsEnabled(true);
  };

  const openTemplateSubmenu = () => {
    setGenStage("templates");
    setSidebarMode("templates");
  };

  const closeTemplateSubmenu = () => {
    setSidebarMode("main");
  };

  const proceedToCourseDetails = () => {
    setIsCourseDetailsEnabled(true);
    setSidebarMode("main");
    setGenStage("details");
  };

  const validateV2Form = (): boolean => {
    const errors: Record<string, string> = {};
    if (!courseName.trim()) {
      errors.courseName = "Course Name is required.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  useEffect(() => {
    if ((genStage !== "templates" && genStage !== "slides") || !containerRef.current) return;
    const container = containerRef.current;
    const syncContainerSize = () => {
      setContainerSize({
        width: container.clientWidth,
        height: container.clientHeight
      });
    };

    syncContainerSize();
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [genStage, introStage, isSidebarCollapsed, sidebarMode]);

  useEffect(() => {
    const syncSession = () => {
      setCurrentRole(getCookie("dev_user_role"));
      setDisplayName(getCookie("dev_display_name") || "Development User");
    };

    syncSession();
    window.addEventListener("focus", syncSession);
    return () => window.removeEventListener("focus", syncSession);
  }, []);

  useEffect(() => {
    // Start fading the background rectangle to current lighter style at 2.1s
    const fadeTimer = setTimeout(() => {
      setIsLighterBg(true);
    }, 2100);

    // Expand the container from square to horizontal rectangle at 2.1s
    const expandTimer = setTimeout(() => {
      setIsExpanded(true);
    }, 2100);

    // Transition to interactive cards stage at 2.9s (after logo finishes fade out and expansion completes)
    const interactiveTimer = setTimeout(() => {
      setIntroStage("interactive");
    }, 2900);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(expandTimer);
      clearTimeout(interactiveTimer);
    };
  }, []);

  // Keyboard shortcut listener for Command Palette (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Poll Slide Blueprint Generation Status
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    let timerId: NodeJS.Timeout;

    if (pollIntervalActive && slideBlueprintId && slideBlueprintStatus === "GENERATING") {
      timerId = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);

      const poll = async () => {
        if (document.visibilityState === "hidden") return;

        if (
          slideGenerationStartedAt &&
          Date.now() - slideGenerationStartedAt > SLIDE_GENERATION_TIMEOUT_MS
        ) {
          setPollIntervalActive(false);
          setIsGeneratingSlides(false);
          setSlideBlueprintStatus("FAILED");
          showToast("error", "Slide blueprint generation timed out. Please retry.");
          return;
        }

        try {
          const res = await getSlideBlueprintDetail(slideBlueprintId);
          setGenerationCount(res.generationCount);
          setSlideBlueprintStatus(res.status);
          setSlideBlueprintProgress(res.progress || null);

          if (res.status === "PENDING_REVIEW") {
            setPollIntervalActive(false);
            if (res.slides) {
              setGeneratedSlides(res.slides);
              if (res.slides.length > 0) {
                setSelectedSlideId(res.slides[0].slideId);
                setSelectedModuleId(res.slides[0].moduleId);
              }
            }
            setIsGeneratingSlides(false);
            setGenStage("slides");
            showToast("success", "Slide blueprints are ready for review!");
          } else if (res.status === "APPROVED") {
            setPollIntervalActive(false);
            setIsGeneratingSlides(false);
          } else if (res.status === "FAILED") {
            setPollIntervalActive(false);
            setIsGeneratingSlides(false);
            showToast("error", res.failureMessage || "Slide blueprint generation failed.");
          }
        } catch (err: unknown) {
          console.error("[Slide Review UI] Polling error:", err);
        }
      };

      intervalId = setInterval(poll, 3000);
      poll(); // Immediate run
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (timerId) clearInterval(timerId);
    };
  }, [pollIntervalActive, slideBlueprintId, slideBlueprintStatus, slideGenerationStartedAt, showToast]);

  // Poll G3 Slide Runtime content compilation progress
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (isCompilingRuntime && slideRuntimeId) {
      const poll = async () => {
        if (document.visibilityState === "hidden") return;
        try {
          const res = await getSlideRuntimeDetail(slideRuntimeId);
          setSlideRuntimeStatus(res.status);
          setSlideRuntimeProgress(res.progress);

          if (res.status === "PENDING_REVIEW" || res.status === "COMPLETED") {
            setIsCompilingRuntime(false);
            if (res.slides && res.slides.length > 0) {
              setCompiledSlides(res.slides);
              // Make sure our viewer references these newly hydrated runtimes
              setGeneratedSlides(res.slides);
              setSelectedSlideId(res.slides[0].slideId);
              setSelectedModuleId(res.slides[0].moduleId);
            }
            setGenStage("slides");
            showToast("success", "Learner-facing runtime slides successfully compiled!");
          } else if (res.status === "FAILED") {
            setIsCompilingRuntime(false);
            setGenStage("slides");
            showToast("error", res.failureMessage || "Slide runtime content compilation failed.");
          }
        } catch (err) {
          console.error("[Stage 03 Poll Error]", err);
        }
      };
      intervalId = setInterval(poll, 3000);
      poll(); // Run immediately
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isCompilingRuntime, slideRuntimeId, showToast]);

  // Keyboard navigation for slides
  useEffect(() => {
    const handleArrowNav = (e: KeyboardEvent) => {
      if (genStage !== "slides" || !selectedSlideId) return;
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        document.activeElement?.tagName === "SELECT"
      ) {
        return;
      }

      const currentModuleSlides = generatedSlides.filter(s => s.moduleId === selectedModuleId);
      const currentIndex = currentModuleSlides.findIndex(s => s.slideId === selectedSlideId);
      if (currentIndex === -1) return;

      if (e.key === "ArrowLeft" && currentIndex > 0) {
        setSelectedSlideId(currentModuleSlides[currentIndex - 1].slideId);
      } else if (e.key === "ArrowRight" && currentIndex < currentModuleSlides.length - 1) {
        setSelectedSlideId(currentModuleSlides[currentIndex + 1].slideId);
      }
    };

    window.addEventListener("keydown", handleArrowNav);
    return () => window.removeEventListener("keydown", handleArrowNav);
  }, [genStage, selectedSlideId, selectedModuleId, generatedSlides]);


  const handleSelectOption = () => {
    clearStudioDraftSession();
    resetStudioDraftState();
    setActiveTab("templates");
    openTemplateSubmenu();
    setIsCourseDetailsEnabled(true);
    setIntroStage("exiting-cards");

    // Sequence 1: Cards shrink/fade out
    setTimeout(() => {
      setIntroStage("exiting-rect");

      // Sequence 2: Outer rectangle shrinks/fades out
      setTimeout(() => {
        setIntroStage("exiting-bg");

        // Sequence 3: Background fades out
        setTimeout(() => {
          setIntroStage("complete");
        }, 400);
      }, 400);
    }, 400);
  };

  const handleGenerateCourse = (templateName: string) => {
    setPreviewTemplate(null);
    setGeneratingCourse(templateName);
    setGenerationStep(0);

    const steps = [
      "Validating templates schema structure...",
      "Generating dynamic module nodes and lessons...",
      "Linking media resource placeholders...",
      "Compiling package bundle.js ...",
      "Registering course permissions in workspace..."
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setGenerationStep(currentStep);
      } else {
        clearInterval(interval);
        setGeneratingCourse(null);
        showToast("success", `Successfully initialized course workspace from '${templateName}'!`);
      }
    }, 800);
  };

  const role = normalizeModuleRole(currentRole);

  // Filter logic
  const filteredTemplates = templatesData.filter((tpl) => {
    const matchesSearch = tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === "all" || tpl.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const getPaletteColors = (palette: string, isDark: boolean) => {
    switch (palette) {
      case "blue":
      case "ocean":
        return {
          text: isDark ? "text-blue-400" : "text-blue-600",
          border: "border-blue-500",
          bg: "bg-blue-500",
          bgLight: "bg-blue-500/10",
          borderLight: "border-blue-500/20",
          hover: "hover:border-blue-500/50 hover:bg-blue-500/10"
        };
      case "green":
      case "emerald":
        return {
          text: isDark ? "text-green-400" : "text-green-600",
          border: "border-green-500",
          bg: "bg-green-500",
          bgLight: "bg-green-500/10",
          borderLight: "border-green-500/20",
          hover: "hover:border-green-500/50 hover:bg-green-500/10"
        };
      case "orange":
        return {
          text: isDark ? "text-orange-400" : "text-orange-600",
          border: "border-orange-500",
          bg: "bg-orange-500",
          bgLight: "bg-orange-500/10",
          borderLight: "border-orange-500/20",
          hover: "hover:border-orange-500/50 hover:bg-orange-500/10"
        };
      case "gold":
        return {
          text: isDark ? "text-amber-400" : "text-amber-600",
          border: "border-amber-500",
          bg: "bg-amber-500",
          bgLight: "bg-amber-500/10",
          borderLight: "border-amber-500/20",
          hover: "hover:border-amber-500/50 hover:bg-amber-500/10"
        };
      case "purple":
        return {
          text: isDark ? "text-purple-400" : "text-purple-600",
          border: "border-purple-500",
          bg: "bg-purple-500",
          bgLight: "bg-purple-500/10",
          borderLight: "border-purple-500/20",
          hover: "hover:border-purple-500/50 hover:bg-purple-500/10"
        };
      case "red":
        return {
          text: isDark ? "text-red-400" : "text-red-600",
          border: "border-red-500",
          bg: "bg-red-500",
          bgLight: "bg-red-500/10",
          borderLight: "border-red-500/20",
          hover: "hover:border-red-500/50 hover:bg-red-500/10"
        };
      case "teal":
      default:
        return {
          text: isDark ? "text-teal-400" : "text-[#2dd4bf]",
          border: "border-teal-500",
          bg: "bg-teal-500",
          bgLight: "bg-teal-500/10",
          borderLight: "border-teal-500/20",
          hover: "hover:border-teal-500/50 hover:bg-[#0c4e5a]/10"
        };
    }
  };
  const getDeviceFrameWrapper = (children: React.ReactNode) => {
    const isDark = isThemePresetDark;
    const containerWidth = isFullscreen && fullscreenSize ? fullscreenSize.width - 160 : containerSize.width;
    const containerHeight = isFullscreen && fullscreenSize ? fullscreenSize.height - 180 : containerSize.height;

    if (viewportSize === "mobile") {
      const screenW = 375;
      const screenH = 812;
      const bezelW = 12; // horizontal padding
      const bezelH_top = 36; // top notch padding
      const bezelH_bot = 24; // bottom home indicator padding
      const borderWidth = 14; // frame border thickness

      const totalW = screenW + (bezelW * 2) + (borderWidth * 2); // 427
      const totalH = screenH + bezelH_top + bezelH_bot + (borderWidth * 2); // 900

      // Safety margin padding inside the container
      const availWidth = Math.max(120, containerWidth - 24);
      const availHeight = Math.max(120, containerHeight - 24);

      const scale = Math.min(availWidth / totalW, availHeight / totalH);
      const displayW = totalW * scale;
      const displayH = totalH * scale;

      return (
        <div style={{ width: `${displayW}px`, height: `${displayH}px` }} className="relative flex items-center justify-center overflow-visible">
          {/* Mobile Phone Mockup Bezel */}
          <div
            className={`rounded-[48px] border-[14px] shadow-2xl transition-all duration-300 select-none flex flex-col justify-start shrink-0 relative ${isDark
              ? "border-[#3e4451] bg-[#212328] shadow-black/90 ring-1 ring-slate-700/50"
              : "border-[#94a3b8] bg-[#f1f5f9] shadow-slate-400/40 ring-1 ring-slate-200"
              }`}
            style={{
              width: `${totalW}px`,
              height: `${totalH}px`,
              paddingTop: `${bezelH_top}px`,
              paddingBottom: `${bezelH_bot}px`,
              paddingLeft: `${bezelW}px`,
              paddingRight: `${bezelW}px`,
              transform: `scale(${scale})`,
              transformOrigin: "center center"
            }}
          >
            {/* Notch Speaker and Camera */}
            <div className={`absolute top-4 left-1/2 transform -translate-x-1/2 w-32 h-6 rounded-full z-20 flex items-center justify-center gap-2.5 px-4 ${isDark ? "bg-[#16181d] border border-slate-800" : "bg-[#1e293b]"
              }`}>
              <div className="w-12 h-1 bg-[#0f1013] rounded-full" /> {/* Speaker */}
              <div className="w-2.5 h-2.5 bg-[#040814] border border-slate-900 rounded-full shrink-0" /> {/* Camera */}
            </div>

            {/* Screen Viewport Container */}
            <div
              className={`w-full h-full rounded-[24px] overflow-hidden border relative text-[var(--TEXT_PRIMARY)] border-[var(--BORDER_PRIMARY)] ${viewportBgClass}`}
              style={{ width: `${screenW}px`, height: `${screenH}px`, containerType: "size", ...cssVariables, ...viewportBgStyle }}
            >
              {/* Decorative Background Artifact Layer */}
              <BackgroundArtifactLayer
                styleId={selectedBgStyle}
                viewportSize={viewportSize}
                primaryColor={activePaletteConfig.primary}
                secondaryColor={activePaletteConfig.secondary}
                accentColor={activePaletteConfig.primary}
                opacity={0.7}
              />

              <div className="w-full h-full p-0 flex flex-col justify-between overflow-y-auto box-border relative z-10">
                {children}
              </div>
            </div>

            {/* Bottom Home Indicator Bar */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-28 h-1 bg-slate-500/50 rounded-full z-20" />
          </div>
        </div>
      );
    }

    if (viewportSize === "tablet") {
      const screenW = 1024;
      const screenH = 768;
      const bezel = 16; // padding
      const borderWidth = 16; // frame border thickness

      const totalW = screenW + (bezel * 2) + (borderWidth * 2); // 1088
      const totalH = screenH + (bezel * 2) + (borderWidth * 2); // 832

      const availWidth = Math.max(160, containerWidth - 24);
      const availHeight = Math.max(160, containerHeight - 24);

      const scale = Math.min(availWidth / totalW, availHeight / totalH);
      const displayW = totalW * scale;
      const displayH = totalH * scale;

      return (
        <div style={{ width: `${displayW}px`, height: `${displayH}px` }} className="relative flex items-center justify-center overflow-visible">
          {/* Tablet Mockup Bezel */}
          <div
            className={`rounded-[32px] border-[16px] shadow-2xl transition-all duration-300 select-none flex flex-col justify-start shrink-0 relative ${isDark
              ? "border-[#3e4451] bg-[#212328] shadow-black/90 ring-1 ring-slate-700/50"
              : "border-[#94a3b8] bg-[#f1f5f9] shadow-slate-400/40 ring-1 ring-slate-200"
              }`}
            style={{
              width: `${totalW}px`,
              height: `${totalH}px`,
              padding: `${bezel}px`,
              transform: `scale(${scale})`,
              transformOrigin: "center center"
            }}
          >
            {/* Camera dot */}
            <div className={`absolute top-2 left-1/2 transform -translate-x-1/2 w-2.5 h-2.5 rounded-full z-20 ${isDark ? "bg-[#040814]" : "bg-slate-350"
              }`} />

            {/* Screen Viewport Container */}
            <div
              className={`w-full h-full rounded-xl overflow-hidden border relative text-[var(--TEXT_PRIMARY)] border-[var(--BORDER_PRIMARY)] ${viewportBgClass}`}
              style={{ width: `${screenW}px`, height: `${screenH}px`, containerType: "size", ...cssVariables, ...viewportBgStyle }}
            >
              {/* Decorative Background Artifact Layer */}
              <BackgroundArtifactLayer
                styleId={selectedBgStyle}
                viewportSize={viewportSize}
                primaryColor={activePaletteConfig.primary}
                secondaryColor={activePaletteConfig.secondary}
                accentColor={activePaletteConfig.primary}
                opacity={0.7}
              />

              <div className="w-full h-full p-0 flex flex-col justify-between overflow-y-auto box-border relative z-10">
                {children}
              </div>
            </div>

            {/* Bottom bar indicator */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-28 h-1 bg-slate-500/30 rounded-full z-20" />
          </div>
        </div>
      );
    }

    // Default: Desktop PC Monitor Bezel
    const screenW = 1280;
    const screenH = 720;
    const borderWidth = 10; // thin bezel frame border
    const standH = 64;
    const standW = 64;
    const baseH = 12;
    const baseW = 200;

    const totalW = screenW + (borderWidth * 2); // 1300
    const totalH = screenH + (borderWidth * 2) + standH + baseH; // 806

    const availWidth = Math.max(200, containerWidth - 24);
    const availHeight = Math.max(200, containerHeight - 24);

    const scale = Math.min(availWidth / totalW, availHeight / totalH);
    const displayW = totalW * scale;
    const displayH = totalH * scale;

    return (
      <div style={{ width: `${displayW}px`, height: `${displayH}px` }} className="relative flex flex-col items-center justify-center overflow-visible">
        {/* Scaled Monitor Box */}
        <div
          className="flex flex-col items-center justify-start shrink-0 relative"
          style={{
            width: `${totalW}px`,
            height: `${totalH}px`,
            transform: `scale(${scale})`,
            transformOrigin: "center center"
          }}
        >
          {/* Monitor Screen Frame Bezel */}
          <div
            className={`rounded-t-xl border-[10px] shadow-2xl transition-all duration-300 select-none flex flex-col justify-start shrink-0 relative w-full ${isDark
              ? "border-[#3e4451] bg-[#212328] shadow-black/90 ring-1 ring-slate-700/50"
              : "border-[#94a3b8] bg-[#f1f5f9] shadow-slate-400/40 ring-1 ring-slate-200"
              }`}
            style={{
              height: `${screenH + (borderWidth * 2)}px`
            }}
          >
            {/* Camera dot */}
            <div className={`absolute top-1.5 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 rounded-full z-20 ${isDark ? "bg-[#040814]" : "bg-slate-350"
              }`} />

            {/* Screen Viewport Container */}
            <div
              className={`w-full h-full overflow-hidden border relative text-[var(--TEXT_PRIMARY)] border-[var(--BORDER_PRIMARY)] ${viewportBgClass}`}
              style={{ width: `${screenW}px`, height: `${screenH}px`, containerType: "size", ...cssVariables, ...viewportBgStyle }}
            >
              {/* Decorative Background Artifact Layer */}
              <BackgroundArtifactLayer
                styleId={selectedBgStyle}
                viewportSize={viewportSize}
                primaryColor={activePaletteConfig.primary}
                secondaryColor={activePaletteConfig.secondary}
                accentColor={activePaletteConfig.primary}
                opacity={0.7}
              />

              <div className="w-full h-full p-0 flex flex-col justify-between overflow-y-auto box-border relative z-10">
                {children}
              </div>
            </div>
          </div>

          {/* Monitor Stand/Neck */}
          <div
            className={`transition-colors shrink-0 relative z-0 border-x ${isDark ? "bg-[#323640] border-[#252830]" : "bg-[#cbd5e1] border-[#94a3b8]"
              }`}
            style={{
              width: `${standW}px`,
              height: `${standH}px`
            }}
          />

          {/* Monitor Base */}
          <div
            className={`rounded-t-lg shadow-md transition-colors shrink-0 border-t ${isDark ? "bg-[#3e4451] border-[#4e5564]" : "bg-[#94a3b8] border-[#b4c6e7]"
              }`}
            style={{
              width: `${baseW}px`,
              height: `${baseH}px`
            }}
          />
        </div>
      </div>
    );
  };

  const renderTemplatePreview = () => {
    const learningDef = getTemplateById(activeViewerTemplate);
    const interactionDef = getInteractionById(activeViewerTemplate);

    if (learningDef) {
      const pm = learningDef.previewMetadata;

      switch (activeViewerTemplate) {
        case "T1":
          const t1Content: T1SingleFocusContent = {
            title: pm.previewTitle,
            body: pm.previewBody || "",
            mediaUrl: pm.previewImage,
            mediaAlt: pm.previewTitle,
            mediaCaption: pm.previewCaption,
            icon: pm.previewIcon
          };
          return (
            <T1SingleFocusRenderer
              content={t1Content}
              viewportSize={viewportSize}
            />
          );

        case "T2":
          const t2Content: T2ListContent = {
            title: pm.previewTitle,
            introText: pm.previewBody,
            items: previewItems(pm.previewItems).map((item) => ({
              title: itemText(item, "title"),
              body: itemText(item, "body"),
              icon: itemText(item, "icon") || undefined
            }))
          };
          return (
            <T2ListRenderer
              content={t2Content}
              viewportSize={viewportSize}
            />
          );

        case "T3":
          const t3Content: T3ComparisonContent = {
            title: pm.previewTitle,
            leftHeader: pm.leftHeader || "",
            leftBody: pm.leftBody || "",
            leftMediaUrl: pm.leftMediaUrl || pm.previewLeftImage,
            leftMediaAlt: pm.leftMediaAlt || pm.leftHeader,
            leftMediaCaption: pm.leftMediaCaption,
            leftIcon: pm.leftIcon,
            rightHeader: pm.rightHeader || "",
            rightBody: pm.rightBody || "",
            rightMediaUrl: pm.rightMediaUrl || pm.previewRightImage,
            rightMediaAlt: pm.rightMediaAlt || pm.rightHeader,
            rightMediaCaption: pm.rightMediaCaption,
            rightIcon: pm.rightIcon,
          };
          return (
            <T3ComparisonRenderer
              content={t3Content}
              viewportSize={viewportSize}
            />
          );

        case "T4":
          const t4Content: T4ProcessContent = {
            title: pm.previewTitle,
            steps: previewItems(pm.previewItems).map((step) => ({
              label: itemText(step, "label"),
              title: itemText(step, "title"),
              body: itemText(step, "body"),
            })),
          };
          return (
            <T4ProcessRenderer
              content={t4Content}
              viewportSize={viewportSize}
            />
          );

        case "T5":
          const t5Content: T5VisualFocusContent = {
            title: pm.previewTitle,
            mediaUrl: pm.previewImage || "",
            mediaAlt: pm.previewTitle,
            mediaCaption: pm.previewCaption,
            sidebarTitle: pm.previewSidebarTitle,
            sidebarBody: pm.previewSidebarBody || "",
          };
          return (
            <T5VisualFocusRenderer
              content={t5Content}
              viewportSize={viewportSize}
            />
          );

        case "T6":
          const t6Content: T6ApplicationContent = {
            title: pm.previewTitle,
            quote: pm.previewQuote || "",
            citation: pm.previewCitation,
            context: pm.previewContext || "",
            commentary: pm.previewCommentary || "",
          };
          return (
            <T6ApplicationRenderer
              content={t6Content}
              viewportSize={viewportSize}
            />
          );

        default:
          return null;
      }
    }

    if (interactionDef) {
      const pm = interactionDef.previewMetadata;

      switch (activeViewerTemplate) {
        case "IT1":
          const it1Content: IT1SelectionContent = {
            question: pm.previewTitle,
            options: previewItems(pm.previewItems).map((item) => ({
              id: itemText(item, "id"),
              text: itemText(item, "text"),
              isCorrect: itemBool(item, "isCorrect")
            })),
            feedbackSuccess: pm.previewFeedbackSuccess || "",
            feedbackFail: pm.previewFeedbackFail || ""
          };
          return (
            <IT1SelectionRenderer
              content={it1Content}
              viewportSize={viewportSize}
            />
          );

        case "IT2":
          const it2Content: IT2MatchingContent = {
            question: pm.previewTitle,
            pairs: previewItems(pm.previewItems).map((item) => ({
              id: itemText(item, "id"),
              key: itemText(item, "key"),
              value: itemText(item, "value")
            })),
            feedbackSuccess: pm.previewFeedbackSuccess,
            feedbackFail: pm.previewFeedbackFail
          };
          return (
            <IT2MatchingRenderer
              content={it2Content}
              viewportSize={viewportSize}
            />
          );

        case "IT3":
          const it3Content: IT3OrderingContent = {
            question: pm.previewTitle,
            items: previewItems(pm.previewItems).map((item, idx) => ({
              id: itemText(item, "id"),
              text: itemText(item, "text"),
              correctOrderIndex: itemNumber(item, "correctOrderIndex", idx)
            })),
            feedbackSuccess: pm.previewFeedbackSuccess,
            feedbackFail: pm.previewFeedbackFail
          };
          return (
            <IT3OrderingRenderer
              content={it3Content}
              viewportSize={viewportSize}
            />
          );

        case "IT4":
          const it4Content: IT4ScenarioDecisionContent = {
            question: pm.previewTitle,
            body: pm.previewBody,
            mediaUrl: pm.previewImage,
            choices: previewItems(pm.previewItems).map((item) => ({
              id: itemText(item, "id"),
              text: itemText(item, "text"),
              outcomeText: itemText(item, "outcomeText"),
              isOptimal: itemBool(item, "isOptimal")
            }))
          };
          return (
            <IT4ScenarioDecisionRenderer
              content={it4Content}
              viewportSize={viewportSize}
            />
          );

        default:
          return null;
      }
    }

    return null;
  };

  const handleLocalSubModuleChange = (
    moduleId: string,
    field: keyof ModuleDraft,
    value: ModuleDraft[keyof ModuleDraft]
  ) => {
    setModulesDraft(prev => prev.map(mod => {
      if (mod.moduleId === moduleId) {
        return { ...mod, [field]: value };
      }
      return mod;
    }));
  };

  const handleLocalBlueprintChange = <TField extends keyof ModuleBlueprint>(
    field: TField,
    value: ModuleBlueprint[TField]
  ) => {
    setBlueprint((prev) => {
      if (!prev) return null;
      return { ...prev, [field]: value };
    });
  };

  const handleBoundaryEdit = (field: "inScope" | "outOfScope" | "assumptions", text: string) => {
    if (!blueprint) return;
    const list = text.split("\n").map(line => line.trim()).filter(Boolean);
    setBlueprint((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        moduleBoundary: {
          ...prev.moduleBoundary,
          [field]: list
        }
      };
    });
  };

  const handleOrgReqsEdit = (field: "appliedRequirements" | "constraints" | "terminologyGuidance", text: string) => {
    if (!blueprint) return;
    const list = text.split("\n").map(line => line.trim()).filter(Boolean);
    setBlueprint((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        organizationRequirements: {
          ...prev.organizationRequirements,
          [field]: list
        }
      };
    });
  };

  const handleCoverageEdit = <TField extends keyof ModuleBlueprintCoverage>(
    index: number,
    field: TField,
    value: ModuleBlueprintCoverage[TField]
  ) => {
    if (!blueprint) return;
    const updated = [...blueprint.mandatoryCoverage];
    updated[index] = { ...updated[index], [field]: value };
    setBlueprint((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        mandatoryCoverage: updated
      };
    });
  };

  const handleAddCoverage = () => {
    if (!blueprint) return;
    const newId = `cov_${Date.now()}`;
    setBlueprint((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        mandatoryCoverage: [
          ...prev.mandatoryCoverage,
          {
            coverageId: newId,
            title: "New Competency/Regulation",
            coverageType: "competency",
            description: "Description of requirement",
            reason: "Why this is required",
            sourceReference: "Reference source",
            priority: "medium"
          }
        ]
      };
    });
  };

  const handleRemoveCoverage = (id: string) => {
    if (!blueprint) return;
    setBlueprint((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        mandatoryCoverage: prev.mandatoryCoverage.filter((c) => c.coverageId !== id)
      };
    });
  };

  const handleGenerateSlides = async () => {
    const moduleBlueprintId = blueprint?.blueprintId || generationRequestId;

    if (!blueprint || !moduleBlueprintId) {
      setIsGeneratingSlides(false);
      setPollIntervalActive(false);
      setSlideBlueprintStatus(null);
      showToast("error", "Module blueprint is not available yet. Please generate the curriculum blueprint first.");
      return;
    }

    console.log("[Studio] Generate Slides clicked", { moduleBlueprintId });
    setIsGeneratingSlides(true);
    setElapsedTime(0);
    setSlideGenerationStartedAt(() => Date.now());
    setSlideBlueprintStatus("GENERATING");
    setSlideBlueprintId(null);
    setSlideBlueprintProgress(null);
    setGeneratedSlides([]);
    setEditedSlideIds(new Set());
    setIsApprovedSuccess(false);
    showToast("info", "Starting slide blueprint generation for all sub-modules...");
    try {
      const result = await initiateSlideBlueprintGeneration(moduleBlueprintId);
      console.log("[Studio] Slide blueprint generation started", result);
      setSlideBlueprintId(result.slideBlueprintId);
      setSlideBlueprintStatus(result.status);
      setPollIntervalActive(true);
    } catch (err: unknown) {
      setSlideBlueprintStatus("FAILED");
      setIsGeneratingSlides(false);
      setPollIntervalActive(false);
      showToast("error", err instanceof Error ? err.message : "Failed to initiate slide blueprint generation.");
    }
  };
  
  const handleRegenerateSubModule = async (subModuleId: string) => {
    const moduleBlueprintId = blueprint?.blueprintId || generationRequestId;
    if (!blueprint || !moduleBlueprintId) {
      showToast("error", "Curriculum blueprint is not available.");
      return;
    }

    console.log("[Studio] Regenerate Sub-module clicked", { moduleBlueprintId, subModuleId });
    setIsGeneratingSlides(true);
    setElapsedTime(0);
    setSlideGenerationStartedAt(() => Date.now());
    setSlideBlueprintStatus("GENERATING");
    setGeneratedSlides((prev) => prev.filter((s) => s.moduleId !== subModuleId));
    
    const completedBatchIds = Array.from(new Set(generatedSlides.filter((s) => s.moduleId !== subModuleId).map((s) => s.moduleId)));
    setSlideBlueprintProgress({
      totalBatches: modulesDraft.length,
      completedBatches: completedBatchIds.length,
      activeBatches: 1,
      completedBatchIds,
      activeBatchIds: [subModuleId],
      failedBatchIds: (slideBlueprintProgress?.failedBatchIds || []).filter((id) => id !== subModuleId),
    });

    showToast("info", "Regenerating slide blueprint for selected sub-module...");
    try {
      const result = await initiateSlideBlueprintGeneration(moduleBlueprintId, [subModuleId]);
      console.log("[Studio] Slide blueprint sub-module regeneration started", result);
      setSlideBlueprintId(result.slideBlueprintId);
      setSlideBlueprintStatus(result.status);
      setPollIntervalActive(true);
    } catch (err: unknown) {
      setSlideBlueprintStatus("FAILED");
      setIsGeneratingSlides(false);
      setPollIntervalActive(false);
      showToast("error", err instanceof Error ? err.message : "Failed to initiate regeneration.");
    }
  };


  const renderSlidePreview = (slide: GeneratedSlide, forcedViewport?: ViewportSize) => {
    if (!slide) return null;
    const activeViewport = forcedViewport || viewportSize;
    const templateId = slide.templateId;
    const content = slide.content;
    const hasHydratedContent = content && Object.keys(content).length > 0;
    const resolvedMediaUrl = slide.imageIntent[0]?.resolvedUrl || slide.mediaUrl;

    switch (templateId) {
      case "T1":
        const t1Body = hasHydratedContent
          ? (content.category ? `[${content.category}] ${content.body || ""}` : content.body || "")
          : `${slide.learningPoint}\n\n${slide.contentIntent}`;
        return (
          <T1SingleFocusRenderer
            content={{
              title: slide.title,
              body: t1Body,
              mediaCaption: hasHydratedContent ? content.caption : undefined,
              mediaUrl: resolvedMediaUrl,
              icon: "Cpu"
            }}
            viewportSize={activeViewport}
          />
        );
      case "T2":
        const t2Items = hasHydratedContent
          ? (content.items || []).map((item) => ({
            title: item.itemTitle,
            body: item.itemBody || item.itemText || "",
            icon: "CheckCircle"
          }))
          : (slide.assessmentCoverage && slide.assessmentCoverage.length >= 2)
            ? slide.assessmentCoverage.map((ac) => ({
              title: ac.topic,
              body: ac.coverageReason,
              icon: "CheckCircle"
            }))
            : [
              { title: "Learning Point", body: slide.learningPoint, icon: "BookOpen" },
              { title: "Content Intent", body: slide.contentIntent, icon: "Cpu" }
            ];
        return (
          <T2ListRenderer
            content={{
              title: slide.title,
              introText: hasHydratedContent ? content.intro : slide.learningPoint,
              items: t2Items
            }}
            viewportSize={activeViewport}
          />
        );
      case "T3":
        return (
              <T3ComparisonRenderer
                content={{
                  title: slide.title,
                  leftHeader: hasHydratedContent ? content.left?.header || "Concept Core" : "Concept Core",
                  leftBody: hasHydratedContent ? content.left?.body || slide.learningPoint : slide.learningPoint,
                  rightHeader: hasHydratedContent ? content.right?.header || "Design Scope" : "Design Scope",
                  rightBody: hasHydratedContent ? content.right?.body || slide.contentIntent : slide.contentIntent,
                }}
                viewportSize={activeViewport}
              />
        );
      case "T4":
        const t4Steps = hasHydratedContent
          ? (content.steps || []).map((step, index) => ({
            label: step.stepLabel || `0${index + 1}`.slice(-2),
            title: step.stepTitle || `Step ${index + 1}`,
            body: step.stepBody || ""
          }))
          : (slide.processStepHints && slide.processStepHints.length >= 3)
            ? slide.processStepHints.map((hint, idx) => ({
              label: `0${idx + 1}`.slice(-2),
              title: hint,
              body: `Detailed execution guidance for: ${hint}`
            }))
            : [
              { label: "01", title: "Objective Formulation", body: slide.learningPoint },
              { label: "02", title: "Process Flow Analysis", body: slide.contentIntent },
              { label: "03", title: "Verification & Review", body: "Conduct final verification and safety checks." }
            ];
        return (
          <T4ProcessRenderer
            content={{
              title: slide.title,
              steps: t4Steps
            }}
            viewportSize={activeViewport}
          />
        );
      case "T5":
        return (
          <T5VisualFocusRenderer
            content={{
              title: slide.title,
              mediaUrl: resolvedMediaUrl || "",
              sidebarTitle: hasHydratedContent ? content.sidebarTitle : "Slide Takeaway",
              sidebarBody: hasHydratedContent ? content.sidebarBody || slide.learningPoint : slide.learningPoint + " " + slide.contentIntent,
            }}
            viewportSize={activeViewport}
          />
        );
      case "T6":
        return (
          <T6ApplicationRenderer
            content={{
              title: slide.title,
              quote: hasHydratedContent ? content.quote || slide.learningPoint : slide.learningPoint,
              citation: hasHydratedContent ? content.citation || "Case Source" : "AI Course Architect",
              context: hasHydratedContent ? content.context || slide.contentIntent : slide.contentIntent,
              commentary: hasHydratedContent ? content.commentary || "Refined compliance checkpoint." : "Refined compliance checkpoint."
            }}
            viewportSize={activeViewport}
          />
        );
      case "IT1":
        const it1Options = hasHydratedContent
          ? (content.options || []).map((opt, index) => ({
            id: opt.optionId || `opt-${index + 1}`,
            text: opt.optionText || "",
            isCorrect: opt.isCorrect ?? false
          }))
          : [
            { id: "opt-1", text: slide.learningPoint, isCorrect: true },
            { id: "opt-2", text: "Incorrect standard scenario alternative.", isCorrect: false }
          ];
        return (
            <IT1SelectionRenderer
              content={{
                question: hasHydratedContent ? content.question || slide.title : slide.title,
                options: it1Options,
                feedbackSuccess: hasHydratedContent ? content.feedback?.success || "Correct response selected." : "Correct response selected.",
                feedbackFail: hasHydratedContent ? content.feedback?.fail || "Incorrect choice. Please review guidelines." : "Incorrect choice. Please review guidelines."
              }}
              viewportSize={activeViewport}
            />
        );
      case "IT2":
        const it2Pairs = hasHydratedContent
          ? (content.pairs || []).map((p, index) => ({
            id: p.pairId || `pair-${index + 1}`,
            key: p.keyText || "",
            value: p.valueText || ""
          }))
          : [
            { id: "pair-1", key: "Observe", value: "Identify safety concerns." },
            { id: "pair-2", key: "Report", value: "Raise concerns upward." }
          ];
        return (
            <IT2MatchingRenderer
              content={{
                question: hasHydratedContent ? content.question || "Match the items." : "Match the items.",
                pairs: it2Pairs,
                feedbackSuccess: hasHydratedContent ? content.feedback?.success : "Success!",
                feedbackFail: hasHydratedContent ? content.feedback?.fail : "Failed, try again."
            }}
            viewportSize={activeViewport}
          />
        );
      case "IT3":
        const it3Items = hasHydratedContent
          ? (content.items || []).map((item, index) => ({
            id: item.itemId || `item-${index + 1}`,
            text: item.itemText || item.itemTitle || "",
            correctOrderIndex: item.correctOrderIndex ?? index
          }))
          : [
            { id: "item-1", text: "Observe safety hazard", correctOrderIndex: 0 },
            { id: "item-2", text: "Pause operational activity", correctOrderIndex: 1 },
            { id: "item-3", text: "Notify leading personnel", correctOrderIndex: 2 }
          ];
        return (
            <IT3OrderingRenderer
              content={{
                question: hasHydratedContent ? content.question || "Sort in correct sequence order." : "Sort in correct sequence order.",
                items: it3Items,
                feedbackSuccess: hasHydratedContent ? content.feedback?.success : "Correct!",
                feedbackFail: hasHydratedContent ? content.feedback?.fail : "Incorrect order."
            }}
            viewportSize={activeViewport}
          />
        );
      case "IT4":
        const it4Choices = hasHydratedContent
          ? (content.choices || []).map((c, index) => ({
            id: c.choiceId || `choice-${index + 1}`,
            text: c.choiceText || "",
            outcomeText: c.outcomeText || "",
            isOptimal: c.isOptimal ?? false
          }))
          : [
            { id: "c-1", text: slide.contentIntent, outcomeText: "Optimal action taken.", isOptimal: true },
            { id: "c-2", text: "Alternative standard baseline path.", outcomeText: "Sub-optimal compliance path.", isOptimal: false }
          ];
        return (
          <IT4ScenarioDecisionRenderer
            content={{
              question: hasHydratedContent ? content.prompt || slide.title : slide.title,
              body: hasHydratedContent ? content.context : slide.learningPoint,
              choices: it4Choices
            }}
            viewportSize={activeViewport}
          />
        );
      default:
        return (
          <T1SingleFocusRenderer
            content={{
              title: slide.title,
              body: `${slide.learningPoint}\n\n${slide.contentIntent}`,
              icon: "Cpu"
            }}
            viewportSize={activeViewport}
          />
        );
    }
  };

  const renderSlideNavigation = () => {
    const currentModuleSlides = generatedSlides.filter(s => s.moduleId === selectedModuleId);
    const currentIndex = currentModuleSlides.findIndex(s => s.slideId === selectedSlideId);
    if (currentIndex === -1) return null;

    const hasPrev = currentIndex > 0;
    const hasNext = currentIndex < currentModuleSlides.length - 1;

    return (
      <div className="flex items-center justify-between border-b pb-4 mb-4 border-slate-700/20">
        <button
          onClick={() => setSelectedSlideId(currentModuleSlides[currentIndex - 1].slideId)}
          disabled={!hasPrev}
          aria-label="Previous slide"
          className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold flex items-center gap-1 transition-all"
        >
          <ChevronLeft size={14} /> Previous
        </button>
        <span className="text-xs text-slate-400 font-bold">
          Slide {currentIndex + 1} of {currentModuleSlides.length}
        </span>
        <button
          onClick={() => setSelectedSlideId(currentModuleSlides[currentIndex + 1].slideId)}
          disabled={!hasNext}
          aria-label="Next slide"
          className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold flex items-center gap-1 transition-all"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    );
  };

  const renderSlideDetailsCollapse = (slide: GeneratedSlide) => {
    const isDark = theme === "dark";
    const detailPanelBg = isDark ? "bg-slate-900/40 border-slate-800/80" : "bg-slate-50 border-slate-200";

    return (
      <div className="space-y-4 pt-4 border-t border-slate-700/20">
        {/* Image Intent */}
        <details className="group">
          <summary className="flex items-center justify-between cursor-pointer list-none text-xs font-bold text-teal-400 hover:text-teal-300 select-none">
            <span>Image Intent ({slide.imageIntent?.length || 0})</span>
            <span className="transition-transform group-open:rotate-180 text-[10px]">▼</span>
          </summary>
          <div className={`mt-2 p-3 border rounded-lg space-y-3 ${detailPanelBg}`}>
            {!slide.imageIntent || slide.imageIntent.length === 0 ? (
              <p className="text-[10px] text-slate-550 italic">No image intent specified for this slide.</p>
            ) : (
              slide.imageIntent.map((img, idx) => (
                <div key={idx} className="space-y-1.5 text-[11px] border-b border-slate-700/20 pb-2 last:border-0 last:pb-0">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-300">Binding: <span className="font-mono text-teal-400">{img.binding || "PH_MEDIA"}</span></span>
                    <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${img.required ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-slate-800 text-slate-400"}`}>
                      {img.required ? "Required" : "Optional"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-450 font-bold block">Keywords:</span>
                    <span className="text-slate-300">{img.keywords?.join(", ") || "None"}</span>
                  </div>
                  <div>
                    <span className="text-slate-450 font-bold block">Description:</span>
                    <p className="text-slate-300 italic leading-relaxed">{img.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 pt-1">
                    <span>Style: <span className="text-slate-300 font-semibold">{img.style}</span></span>
                    <span className="capitalize">Orientation: <span className="text-slate-300 font-semibold">{img.orientation}</span></span>
                  </div>
                </div>
              ))
            )}
          </div>
        </details>

        {/* Icon Intent */}
        <details className="group">
          <summary className="flex items-center justify-between cursor-pointer list-none text-xs font-bold text-teal-400 hover:text-teal-300 select-none">
            <span>Icon Intent ({slide.iconIntent?.length || 0})</span>
            <span className="transition-transform group-open:rotate-180 text-[10px]">▼</span>
          </summary>
          <div className={`mt-2 p-3 border rounded-lg space-y-3 ${detailPanelBg}`}>
            {!slide.iconIntent || slide.iconIntent.length === 0 ? (
              <p className="text-[10px] text-slate-555 italic">No icon intent specified for this slide.</p>
            ) : (
              slide.iconIntent.map((icon, idx) => (
                <div key={idx} className="space-y-1.5 text-[11px] border-b border-slate-700/20 pb-2 last:border-0 last:pb-0">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-300">Binding: <span className="font-mono text-teal-400">{icon.binding || "PH_ICON"}</span></span>
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-1 py-0.5 rounded uppercase font-mono">{icon.category}</span>
                  </div>
                  <div>
                    <span className="text-slate-450 font-bold block">Keywords:</span>
                    <span className="text-slate-300">{icon.keywords?.join(", ") || "None"}</span>
                  </div>
                  <div>
                    <span className="text-slate-455 font-bold">Style:</span> <span className="text-slate-300 capitalize">{icon.style}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </details>

        {/* Assessment Coverage */}
        <details className="group">
          <summary className="flex items-center justify-between cursor-pointer list-none text-xs font-bold text-teal-400 hover:text-teal-300 select-none">
            <span>Assessment Coverage ({slide.assessmentCoverage?.length || 0})</span>
            <span className="transition-transform group-open:rotate-180 text-[10px]">▼</span>
          </summary>
          <div className={`mt-2 p-3 border rounded-lg space-y-3 ${detailPanelBg}`}>
            {!slide.assessmentCoverage || slide.assessmentCoverage.length === 0 ? (
              <p className="text-[10px] text-slate-550 italic">No assessment coverage defined for this slide.</p>
            ) : (
              slide.assessmentCoverage.map((ac, idx) => (
                <div key={idx} className="space-y-1 text-[11px] border-b border-slate-700/20 pb-2 last:border-0 last:pb-0">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-300">{ac.topic}</span>
                    <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${ac.importance === "critical"
                      ? "bg-red-500/10 text-red-400 border border-red-500/20"
                      : ac.importance === "high"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      }`}>
                      {ac.importance}
                    </span>
                  </div>
                  <p className="text-slate-400 leading-relaxed italic">{ac.coverageReason}</p>
                </div>
              ))
            )}
          </div>
        </details>
      </div>
    );
  };

  const renderV2IntakeForm = () => {
    const handleSubmitV2 = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateV2Form()) {
        showToast("error", "Please fix form validation errors before generating.");
        return;
      }
      setIsSubmitting(true);
      showToast("info", "Submitting fabrication request configuration...");

      let finalCreatorInstructions = creatorInstructions;
      if (trainingObjective.trim()) {
        finalCreatorInstructions += `\n\nTraining Objective: ${trainingObjective}`;
      }

      try {
        const payload: IntakeFormInput = {
          title: courseName,
          targetAudience: targetAudience.trim() || undefined,
          industry: industrySector.trim() || undefined,
          jurisdiction: jurisdictionLocation.trim() || undefined,
          operationalArea: operationalArea.trim() || undefined,
          complexityLevel: complexityLevel === "Basic"
            ? "Foundation"
            : complexityLevel === "Intermediate"
              ? "Intermediate"
              : "Advanced",
          creatorInstructions: finalCreatorInstructions.trim() || undefined,
          referenceMaterial: referenceMaterial.trim() || undefined,
          estimatedDurationMinutes: desiredDuration !== "" ? Number(desiredDuration) : undefined,
          targetCompetencyIds: []
        };

        const result = await submitFabricationRequest(payload);
        showToast("success", "AI Design pipeline successfully initiated!");
        setGenerationRequestId(result.requestId);
        setIsGeneratingBlueprint(true);
      } catch (err: unknown) {
        showToast("error", err instanceof Error ? err.message : "Failed to submit fabrication request.");
      } finally {
        setIsSubmitting(false);
      }
    };

    const isFormDark = theme === "dark";
    const panelClass = isFormDark
      ? "bg-[#1a1b1e] border-slate-800 shadow-black/20"
      : "bg-white border-slate-200 shadow-sm";
    const headingClass = isFormDark ? "text-white" : "text-brand-navy";
    const labelClass = isFormDark ? "text-slate-200" : "text-brand-navy";
    const helperTextClass = isFormDark ? "text-slate-350" : "text-slate-655";
    const errorTextClass = isFormDark ? "text-red-300" : "text-red-600";
    const inputClass = isFormDark
      ? "bg-slate-900 border-slate-800 text-white placeholder-slate-600"
      : "bg-white border-slate-300 text-brand-navy placeholder-slate-400";
    const controlClass = `w-full h-10 px-3.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal-500 ${inputClass}`;
    const textareaClass = `w-full p-3.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal-500 resize-y ${inputClass}`;
    const advancedShellClass = isFormDark ? "border-slate-800" : "border-slate-200";
    const advancedSummaryClass = isFormDark ? "bg-slate-900/50" : "bg-slate-50";
    const advancedBodyClass = isFormDark ? "border-slate-800" : "border-slate-200";

    return (
      <div className="space-y-6 w-full max-w-6xl mx-auto px-4 py-4 overflow-y-auto max-h-[82vh] scrollbar-thin">

        <form onSubmit={handleSubmitV2} className={`border p-6 rounded-xl space-y-6 ${panelClass}`}>
          <h4 className={`text-xs font-bold uppercase tracking-wider border-b pb-2 flex items-center gap-1.5 ${headingClass} ${isFormDark ? "border-slate-800" : "border-slate-200"}`}>
            <FileText size={14} className={`shrink-0 ${headingClass}`} />
            Course Specifications V2
          </h4>

          <div className="space-y-4">
            {/* 1. Training Module / Course Name */}
            <div>
              <label htmlFor="course-name" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                Training Module / Course Name <span className={errorTextClass}>*</span>
              </label>
              <input
                id="course-name"
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. California Workplace Harassment Prevention"
                className={controlClass}
              />
              {formErrors.courseName && (
                <span className={`text-[10px] font-medium block mt-1 ${errorTextClass}`} role="alert">
                  {formErrors.courseName}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 2. Target Audience */}
              <div>
                <label htmlFor="target-audience" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                  Target Audience <span className={helperTextClass}>(Optional)</span>
                </label>
                <input
                  id="target-audience"
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g. All supervisors and managers"
                  className={controlClass}
                />
                {formErrors.targetAudience && (
                  <span className={`text-[10px] font-medium block mt-1 ${errorTextClass}`} role="alert">
                    {formErrors.targetAudience}
                  </span>
                )}
              </div>

              {/* 3. Industry / Sector */}
              <div>
                <label htmlFor="industry-sector" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                  Industry / Sector <span className={helperTextClass}>(Optional)</span>
                </label>
                <input
                  id="industry-sector"
                  type="text"
                  value={industrySector}
                  onChange={(e) => setIndustrySector(e.target.value)}
                  placeholder="e.g. Technology, Retail, Hospitality"
                  className={controlClass}
                />
                {formErrors.industrySector && (
                  <span className={`text-[10px] font-medium block mt-1 ${errorTextClass}`} role="alert">
                    {formErrors.industrySector}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 4. Jurisdiction / Applicable Location */}
              <div>
                <label htmlFor="jurisdiction-location" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                  Jurisdiction / Applicable Location <span className={helperTextClass}>(Optional)</span>
                </label>
                <input
                  id="jurisdiction-location"
                  type="text"
                  value={jurisdictionLocation}
                  onChange={(e) => setJurisdictionLocation(e.target.value)}
                  placeholder="e.g. California, US Federal"
                  className={controlClass}
                />
                {formErrors.jurisdiction && (
                  <span className={`text-[10px] font-medium block mt-1 ${errorTextClass}`} role="alert">
                    {formErrors.jurisdiction}
                  </span>
                )}
              </div>

              {/* 5. Operational Area / Work Area */}
              <div>
                <label htmlFor="operational-area" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                  Operational Area / Work Area <span className={helperTextClass}>(Optional)</span>
                </label>
                <input
                  id="operational-area"
                  type="text"
                  value={operationalArea}
                  onChange={(e) => setOperationalArea(e.target.value)}
                  placeholder="e.g. Frontline Operations, Corporate Office"
                  className={controlClass}
                />
              </div>
            </div>

            {/* 6. Training Complexity Level */}
            <div>
              <label htmlFor="complexity-level" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                Training Complexity Level <span className={helperTextClass}>(Basic by default)</span>
              </label>
              <select
                id="complexity-level"
                value={complexityLevel}
                onChange={(e) => setComplexityLevel(e.target.value as "Basic" | "Intermediate" | "Advanced")}
                className={controlClass}
              >
                <option value="Basic">Basic</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 7. Creator Instructions */}
              <div>
                <label htmlFor="creator-instructions" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                  Creator Instructions <span className={helperTextClass}>(Optional)</span>
                </label>
                <textarea
                  id="creator-instructions"
                  rows={4}
                  value={creatorInstructions}
                  onChange={(e) => setCreatorInstructions(e.target.value)}
                  placeholder="Detail what key topics to include, specific tone of voice, formatting notes, etc."
                  className={textareaClass}
                />
                {formErrors.creatorInstructions && (
                  <span className={`text-[10px] font-medium block mt-1 ${errorTextClass}`} role="alert">
                    {formErrors.creatorInstructions}
                  </span>
                )}
              </div>

              {/* 8. Reference Material */}
              <div>
                <label htmlFor="reference-material" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                  Reference Material / Reference Documents
                </label>
                <textarea
                  id="reference-material"
                  rows={4}
                  value={referenceMaterial}
                  onChange={(e) => setReferenceMaterial(e.target.value)}
                  placeholder="Paste reference text, standards, laws, or company policies here."
                  className={textareaClass}
                />
              </div>
            </div>

            {/* Optional Advanced Controls Accordion */}
            <div className={`border rounded-lg overflow-hidden ${advancedShellClass}`}>
              <details className="group">
                <summary className={`flex items-center justify-between p-3.5 cursor-pointer select-none ${advancedSummaryClass}`}>
                  <span className={`text-xs font-bold uppercase ${labelClass}`}>
                    Optional Advanced Controls
                  </span>
                  <ChevronDown className="text-slate-500 transition-transform group-open:rotate-180" size={16} />
                </summary>
                <div className={`p-4 space-y-4 border-t ${advancedBodyClass}`}>
                  {/* Training Objective */}
                  <div>
                    <label htmlFor="training-objective" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                      Training Objective
                    </label>
                    <input
                      id="training-objective"
                      type="text"
                      value={trainingObjective}
                      onChange={(e) => setTrainingObjective(e.target.value)}
                      placeholder="e.g. Enable managers to spot micro-aggressions and run direct interventions"
                      className={controlClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {/* Desired Duration Override */}
                    <div>
                      <label htmlFor="desired-duration" className={`text-[10px] font-bold uppercase block mb-1 ${labelClass}`}>
                        Desired Duration Override <span className={helperTextClass}>(mins)</span>
                      </label>
                      <input
                        id="desired-duration"
                        type="number"
                        value={desiredDuration}
                        onChange={(e) => setDesiredDuration(e.target.value !== "" ? Number(e.target.value) : "")}
                        placeholder="e.g. 45"
                        className={controlClass}
                      />
                    </div>
                  </div>
                </div>
              </details>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 flex items-center justify-center gap-2 py-2.5 px-4 bg-teal-500 hover:bg-teal-400 text-slate-950 hover:shadow-teal-glow text-xs font-bold rounded shadow-sm transition-default disabled:opacity-40"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin shrink-0" size={16} />
                Initializing Content Fabrication...
              </>
            ) : (
              <>
                <Cpu size={16} className="shrink-0" />
                Generate Curriculum Blueprint
              </>
            )}
          </button>
        </form>
      </div>
    );
  };

  const renderGenerationWorkflow = () => {
    const isWorkflowDark = theme === "dark";
    const workflowPanelClass = isWorkflowDark
      ? "bg-[#1a1b1e] border-color-border-subtle"
      : "bg-white border-slate-200";
    const workflowFieldClass = isWorkflowDark
      ? "bg-slate-900 border-color-border-default text-white placeholder-slate-600"
      : "bg-slate-50 border-slate-300 text-brand-navy placeholder-slate-400";
    const workflowMutedFieldClass = isWorkflowDark
      ? "bg-slate-800 border-slate-700/40 text-white placeholder-slate-600"
      : "bg-slate-100 border-slate-300 text-brand-navy placeholder-slate-400";
    const workflowLabelClass = isWorkflowDark ? "text-slate-300" : "text-brand-navy";
    const workflowHeadingClass = isWorkflowDark ? "text-white" : "text-brand-navy";
    const workflowSubtlePanelClass = isWorkflowDark
      ? "bg-slate-900 border-slate-700/20"
      : "bg-slate-50 border-slate-200";
    const workflowDividerClass = isWorkflowDark ? "border-slate-700/20" : "border-slate-200";

    if (isCompilingRuntime || genStage === "runtimes") {
      const completedRuntimeBatchIds = new Set(slideRuntimeProgress?.completedBatchIds || []);
      const activeRuntimeBatchIds = new Set(slideRuntimeProgress?.activeBatchIds || []);
      const failedRuntimeBatchIds = new Set(slideRuntimeProgress?.failedBatchIds || []);
      const totalRuntimeBatches = slideRuntimeProgress?.totalBatches || generatedSlides.length || 0;

      return (
        <div className="flex-1 flex flex-col items-center justify-center py-20 bg-bg-base animate-in fade-in duration-300">
          <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-emerald-500 animate-spin" />
              <Cpu className="text-emerald-400 animate-pulse" size={24} />
            </div>
            <div className="space-y-1">
              <h3 className={`text-sm font-bold ${workflowHeadingClass}`}>Generating Slide Content</h3>
              <p className="text-xs text-text-muted max-w-sm leading-relaxed">
                Euclid is compiling learner-facing runtime slides, hydrating template visual assets, and setting up interactive hotspots...
              </p>
            </div>
            {totalRuntimeBatches > 0 && (
              <div className={`w-full rounded-xl border p-3 text-left ${workflowSubtlePanelClass}`}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${workflowLabelClass}`}>
                    Slide Content Batches
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-400">
                    {slideRuntimeProgress?.completedBatches || 0}/{totalRuntimeBatches}
                  </span>
                </div>
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {generatedSlides.map((slide, index) => {
                    const isComplete = completedRuntimeBatchIds.has(slide.slideId);
                    const isActive = activeRuntimeBatchIds.has(slide.slideId);
                    const isFailed = failedRuntimeBatchIds.has(slide.slideId);

                    return (
                      <div
                        key={slide.slideId}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${isFailed
                          ? isWorkflowDark
                            ? "border-red-400/30 bg-red-500/10 text-red-300"
                            : "border-red-200 bg-red-50 text-red-700"
                          : isComplete
                            ? isWorkflowDark
                              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : isActive
                              ? isWorkflowDark
                                ? "border-amber-400/30 bg-amber-500/10 text-amber-200"
                                : "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-slate-500/20 bg-transparent text-text-muted"
                          }`}
                      >
                        {isFailed ? (
                          <AlertCircle size={14} />
                        ) : isComplete ? (
                          <CheckCircle2 size={14} />
                        ) : isActive ? (
                          <Loader2 className="animate-spin" size={14} />
                        ) : (
                          <span className="h-3.5 w-3.5 rounded-full border border-current opacity-50" />
                        )}
                        <span className="shrink-0 font-mono text-[10px] opacity-70">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{slide.title || slide.slideTitle}</span>
                      </div>
                    );
                  })}
                </div>
                {!slideRuntimeProgress && (
                  <p className="mt-2 text-[11px] text-text-muted">
                    Waiting for the first runtime progress update...
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (isGeneratingSlides) {
      const completedBatchIds = new Set(slideBlueprintProgress?.completedBatchIds || []);
      const activeBatchIds = new Set(slideBlueprintProgress?.activeBatchIds || []);
      const failedBatchIds = new Set(slideBlueprintProgress?.failedBatchIds || []);

      return (
        <div className="flex-1 flex flex-col items-center justify-center py-20 bg-bg-base">
          <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-teal-500 animate-spin" />
              <Sparkles className="text-teal-400 animate-pulse" size={24} />
            </div>
            <div className="space-y-1">
              <h3 className={`text-sm font-bold ${workflowHeadingClass}`}>Generating Slide Blueprints</h3>
              <p className="text-xs text-text-muted max-w-sm leading-relaxed">
                Euclid&apos;s Content Fabrication Pipeline is compiling templates, layout structures, and mapping mandatory coverage refs...
              </p>
            </div>
            {modulesDraft.length > 0 && (
              <div className={`w-full rounded-xl border p-3 text-left ${workflowSubtlePanelClass}`}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${workflowLabelClass}`}>
                    Topic Batches
                  </span>
                  <span className="text-[11px] font-semibold text-brand-teal">
                    {slideBlueprintProgress?.completedBatches || 0}/{slideBlueprintProgress?.totalBatches || modulesDraft.length}
                  </span>
                </div>
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {modulesDraft.map((module) => {
                    const isComplete = completedBatchIds.has(module.moduleId);
                    const isActive = activeBatchIds.has(module.moduleId);
                    const isFailed = failedBatchIds.has(module.moduleId);
                    return (
                      <div
                        key={module.moduleId}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${isFailed
                          ? isWorkflowDark
                            ? "border-red-400/30 bg-red-500/10 text-red-300"
                            : "border-red-200 bg-red-50 text-red-700"
                          : isComplete
                            ? isWorkflowDark
                              ? "border-teal-400/30 bg-teal-500/10 text-teal-300"
                              : "border-teal-200 bg-teal-50 text-teal-700"
                            : isActive
                              ? isWorkflowDark
                                ? "border-amber-400/30 bg-amber-500/10 text-amber-200"
                                : "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-slate-500/20 bg-transparent text-text-muted"
                          }`}
                      >
                        {isFailed ? (
                          <AlertCircle size={14} />
                        ) : isComplete ? (
                          <CheckCircle2 size={14} />
                        ) : isActive ? (
                          <Loader2 className="animate-spin" size={14} />
                        ) : (
                          <span className="h-3.5 w-3.5 rounded-full border border-current opacity-50" />
                        )}
                        <span className="min-w-0 flex-1 truncate">{module.title}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    switch (genStage) {
      case "details":
        if (isGeneratingBlueprint) {
          return (
            <GeneratingStep
              requestId={generationRequestId!}
              initialTitle={courseName}
              onSuccess={(detail) => {
                if (detail.blueprint) {
                  const blueprintWithId = {
                    ...detail.blueprint,
                    blueprintId: detail.blueprint.blueprintId || detail.requestId
                  };
                  setBlueprint(blueprintWithId);
                  const drafts = blueprintWithId.topics.map((t) => ({
                    moduleId: t.topicId,
                    title: t.title,
                    learningObjective: t.learningOutcome,
                    estimatedMinutes: t.estimatedMinutes,
                    purpose: t.purpose,
                    priority: t.priority,
                    mandatoryCoverageRefs: t.mandatoryCoverageRefs
                  }));
                  setModulesDraft(drafts);
                  if (drafts.length > 0) {
                    setSelectedModuleId(drafts[0].moduleId);
                  }
                  setGenStage("modules");
                  setIsSidebarCollapsed(true);
                  setIsGeneratingBlueprint(false);
                }
              }}
              onRetry={() => {
                setIsGeneratingBlueprint(false);
                setGenerationRequestId(null);
              }}
              showToast={showToast}
            />
          );
        } else {
          return renderV2IntakeForm();
        }

      case "modules":
        if (!blueprint) {
          return (
            <div className="text-center py-12">
              <p className="text-xs text-text-muted">No blueprint generated. Please return to Course Details.</p>
              <button onClick={() => setGenStage("details")} className="mt-4 px-4 py-2 bg-brand-navy text-white text-xs font-semibold rounded">
                Go to Details
              </button>
            </div>
          );
        }

        const activeSubModule = modulesDraft.find(mod => mod.moduleId === selectedModuleId);

        return (
          <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4 border-slate-700/30">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={blueprint.moduleName}
                  onChange={(e) => handleLocalBlueprintChange("moduleName", e.target.value)}
                  className={`bg-transparent font-display text-xl font-bold border-b border-transparent focus:border-brand-teal focus:outline-none max-w-md ${workflowHeadingClass}`}
                />
              </div>
              <button
                onClick={handleGenerateSlides}
                className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all"
              >
                <Sparkles size={12} className="fill-current text-slate-950" /> Next / Generate Slides
              </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Form: Selected Sub-module */}
              <div className="lg:col-span-2 space-y-4">
                <div className={`border p-6 rounded-xl shadow-sm space-y-4 ${workflowPanelClass}`}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-2">
                    <Layers size={14} /> Sub-module Configuration
                  </h3>

                  {activeSubModule ? (
                    <div className="space-y-4">
                      <div>
                        <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                          Sub-module Title
                        </label>
                        <input
                          type="text"
                          value={activeSubModule.title}
                          onChange={(e) => handleLocalSubModuleChange(activeSubModule.moduleId, "title", e.target.value)}
                          className={`w-full h-10 px-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal ${workflowFieldClass}`}
                        />
                      </div>

                      <div>
                        <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                          Learning Objective
                        </label>
                        <textarea
                          rows={3}
                          value={activeSubModule.learningObjective}
                          onChange={(e) => handleLocalSubModuleChange(activeSubModule.moduleId, "learningObjective", e.target.value)}
                          className={`w-full p-3 border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none ${workflowFieldClass}`}
                        />
                      </div>

                      <div>
                        <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                          Purpose / Focus Topics
                        </label>
                        <textarea
                          rows={3}
                          value={activeSubModule.purpose || ""}
                          onChange={(e) => handleLocalSubModuleChange(activeSubModule.moduleId, "purpose", e.target.value)}
                          className={`w-full p-3 border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none ${workflowFieldClass}`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                            Duration (minutes)
                          </label>
                          <input
                            type="number"
                            value={activeSubModule.estimatedMinutes}
                            onChange={(e) => handleLocalSubModuleChange(activeSubModule.moduleId, "estimatedMinutes", parseInt(e.target.value) || 5)}
                            className={`w-full h-10 px-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal ${workflowFieldClass}`}
                          />
                        </div>

                        <div>
                          <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                            Priority
                          </label>
                          <select
                            value={activeSubModule.priority || "medium"}
                            onChange={(e) => handleLocalSubModuleChange(activeSubModule.moduleId, "priority", e.target.value)}
                            className={`w-full h-10 px-3 border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand-teal ${workflowFieldClass}`}
                          >
                            <option value="critical">Critical</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>
                      </div>

                      {/* Association with Mandatory Coverages */}
                      <div>
                        <label className={`text-[10px] font-bold uppercase block mb-1.5 ${workflowLabelClass}`}>
                          Associated Regulations / Competencies
                        </label>
                        <div className={`space-y-1.5 max-h-40 overflow-y-auto border p-2.5 rounded-lg ${workflowSubtlePanelClass}`}>
                          {blueprint.mandatoryCoverage.map((cov) => {
                            const refs = activeSubModule.mandatoryCoverageRefs || [];
                            const isChecked = refs.includes(cov.coverageId);
                            return (
                              <label key={cov.coverageId} className={`flex items-center gap-2.5 text-xs cursor-pointer select-none ${workflowLabelClass}`}>
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    const nextRefs = e.target.checked
                                      ? [...refs, cov.coverageId]
                                      : refs.filter((id: string) => id !== cov.coverageId);
                                    handleLocalSubModuleChange(activeSubModule.moduleId, "mandatoryCoverageRefs", nextRefs);
                                  }}
                                  className="accent-brand-teal rounded text-brand-teal w-3.5 h-3.5"
                                />
                                <span className="font-semibold">{cov.title}</span>
                                <span className="text-[10px] text-text-muted">({cov.sourceReference})</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-xs text-text-muted">
                      Select a module from the secondary sidebar to configure details.
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Global Course Blueprint Configs */}
              <div className="space-y-4">
                <div className={`border p-5 rounded-xl shadow-sm space-y-4 ${workflowPanelClass}`}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                    <Settings size={14} /> Global Blueprint Specs
                  </h3>

                  {/* Context Info */}
                  <div className="space-y-3">
                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        Industry Context
                      </label>
                      <input
                        type="text"
                        value={blueprint.context?.industry || ""}
                        onChange={(e) => {
                          setBlueprint((prev) => prev ? ({
                            ...prev,
                            context: { ...prev.context, industry: e.target.value }
                          }) : prev);
                        }}
                        className={`w-full h-8 px-2.5 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-teal ${workflowFieldClass}`}
                      />
                    </div>

                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        Jurisdiction Context
                      </label>
                      <input
                        type="text"
                        value={blueprint.context?.jurisdiction || ""}
                        onChange={(e) => {
                          setBlueprint((prev) => prev ? ({
                            ...prev,
                            context: { ...prev.context, jurisdiction: e.target.value }
                          }) : prev);
                        }}
                        className={`w-full h-8 px-2.5 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-teal ${workflowFieldClass}`}
                      />
                    </div>
                  </div>

                  {/* Boundary Lists */}
                  <div className={`space-y-3 pt-3 border-t ${workflowDividerClass}`}>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">Boundary & Scope</span>

                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        In Scope (one item per line)
                      </label>
                      <textarea
                        rows={3}
                        value={blueprint.moduleBoundary?.inScope?.join("\n") || ""}
                        onChange={(e) => handleBoundaryEdit("inScope", e.target.value)}
                        className={`w-full p-2 border rounded-lg text-[10px] focus:outline-none resize-none ${workflowFieldClass}`}
                      />
                    </div>

                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        Out of Scope (one item per line)
                      </label>
                      <textarea
                        rows={3}
                        value={blueprint.moduleBoundary?.outOfScope?.join("\n") || ""}
                        onChange={(e) => handleBoundaryEdit("outOfScope", e.target.value)}
                        className={`w-full p-2 border rounded-lg text-[10px] focus:outline-none resize-none ${workflowFieldClass}`}
                      />
                    </div>

                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        Assumptions (one item per line)
                      </label>
                      <textarea
                        rows={3}
                        value={blueprint.moduleBoundary?.assumptions?.join("\n") || ""}
                        onChange={(e) => handleBoundaryEdit("assumptions", e.target.value)}
                        className={`w-full p-2 border rounded-lg text-[10px] focus:outline-none resize-none ${workflowFieldClass}`}
                      />
                    </div>
                  </div>

                  {/* Organization Requirements */}
                  <div className={`space-y-3 pt-3 border-t ${workflowDividerClass}`}>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">Org Guidelines</span>

                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        Applied Requirements
                      </label>
                      <textarea
                        rows={2}
                        value={blueprint.organizationRequirements?.appliedRequirements?.join("\n") || ""}
                        onChange={(e) => handleOrgReqsEdit("appliedRequirements", e.target.value)}
                        className={`w-full p-2 border rounded-lg text-[10px] focus:outline-none resize-none ${workflowFieldClass}`}
                      />
                    </div>

                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        Constraints (one item per line)
                      </label>
                      <textarea
                        rows={2}
                        value={blueprint.organizationRequirements?.constraints?.join("\n") || ""}
                        onChange={(e) => handleOrgReqsEdit("constraints", e.target.value)}
                        className={`w-full p-2 border rounded-lg text-[10px] focus:outline-none resize-none ${workflowFieldClass}`}
                      />
                    </div>

                    <div>
                      <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                        Terminology Guidance
                      </label>
                      <textarea
                        rows={2}
                        value={blueprint.organizationRequirements?.terminologyGuidance?.join("\n") || ""}
                        onChange={(e) => handleOrgReqsEdit("terminologyGuidance", e.target.value)}
                        className={`w-full p-2 border rounded-lg text-[10px] focus:outline-none resize-none ${workflowFieldClass}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Mandatory Coverage Manager */}
                <div className={`border p-5 rounded-xl shadow-sm space-y-3 ${workflowPanelClass}`}>
                  <div className={`flex justify-between items-center pb-2 border-b ${workflowDividerClass}`}>
                    <span className={`text-xs font-bold uppercase tracking-wider ${workflowHeadingClass}`}>Mandatory Coverage</span>
                    <button
                      onClick={handleAddCoverage}
                      className="p-1 rounded bg-teal-500/10 border border-teal-500/20 text-teal-400 hover:bg-teal-500/20 transition-all"
                      title="Add Coverage Requirement"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
                    {blueprint.mandatoryCoverage.map((cov, idx) => (
                      <div key={cov.coverageId} className={`p-3 rounded-lg border relative space-y-2 ${workflowSubtlePanelClass}`}>
                        <button
                          onClick={() => handleRemoveCoverage(cov.coverageId)}
                          className="absolute right-2 top-2 p-1 text-slate-500 hover:text-red-400 transition-colors"
                          title="Remove Requirement"
                        >
                          <Trash2 size={12} />
                        </button>

                        <div>
                          <input
                            type="text"
                            value={cov.title}
                            onChange={(e) => handleCoverageEdit(idx, "title", e.target.value)}
                            className={`bg-transparent text-[11px] font-bold border-b border-transparent focus:border-brand-teal focus:outline-none w-4/5 ${workflowHeadingClass}`}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={cov.sourceReference}
                            placeholder="Reference source"
                            onChange={(e) => handleCoverageEdit(idx, "sourceReference", e.target.value)}
                            className={`w-full border rounded p-1 text-[10px] focus:outline-none ${workflowMutedFieldClass}`}
                          />
                          <select
                            value={cov.coverageType}
                            onChange={(e) => handleCoverageEdit(
                              idx,
                              "coverageType",
                              e.target.value as ModuleBlueprintCoverage["coverageType"]
                            )}
                            className={`w-full border rounded p-1 text-[10px] focus:outline-none ${workflowMutedFieldClass}`}
                          >
                            <option value="competency">Competency</option>
                            <option value="regulation">Regulation</option>
                            <option value="organization">Organization</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "slides":
        if (isApprovedSuccess) {
          return (
            <div className="max-w-lg mx-auto py-16 text-center space-y-6 bg-bg-white border border-color-border-subtle p-8 rounded-radius-md shadow-sm relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-brand-teal/5 rounded-full blur-2xl pointer-events-none" />
              <div className="inline-flex p-3 bg-teal-500/10 border border-teal-500/15 text-teal-400 rounded-full">
                <CheckCircle2 size={36} />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-brand-navy dark:text-white uppercase tracking-wider">Slide Plan Approved</h3>
                <div className="text-xs text-brand-teal font-mono font-bold bg-brand-teal/5 border border-brand-teal/15 py-1 px-3.5 inline-block rounded-full">
                  ID: {slideBlueprintId || "sb_stub_001"}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto pt-2">
                  Slide plan approved. Content generation is beginning — this feature is coming in the next stage.
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setIsApprovedSuccess(false);
                    setGenStage("templates");
                  }}
                  className="w-full py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold rounded shadow-sm transition-default"
                >
                  Return to Studio
                </button>
              </div>
            </div>
          );
        }

        const currentModuleSlides = generatedSlides.filter(s => s.moduleId === selectedModuleId);
        const activeSlide = generatedSlides.find(s => s.slideId === selectedSlideId);

        // Count N slides across M topics (modules)
        const totalSlides = generatedSlides.length;
        const totalTopics = modulesDraft.length;

        return (
          <div className="space-y-4 max-w-7xl mx-auto animate-in fade-in duration-300">
            {/* Top Toolbar: Slide List and Viewport Sizer */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-3 border-slate-700/25">
              {/* Horizontal Slides List */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin py-1 pr-4">
                  <span className={`text-[10px] font-bold uppercase tracking-wider whitespace-nowrap mr-1 ${workflowHeadingClass}`}>
                    Slides:
                  </span>
                  {currentModuleSlides.map((slide, index) => {
                    const isSelected = selectedSlideId === slide.slideId;
                    const hasEdits = editedSlideIds.has(slide.slideId);

                    return (
                      <div
                        key={slide.slideId}
                        onClick={() => setSelectedSlideId(slide.slideId)}
                        className={`cursor-pointer flex flex-col items-center justify-center rounded-lg border transition-all relative select-none group w-20 h-15 shrink-0 ${isSelected
                          ? isWorkflowDark
                            ? "bg-[#252830] border-teal-500 text-white shadow-md shadow-teal-950/20"
                            : "bg-white border-brand-teal text-brand-navy font-bold shadow-sm"
                          : isWorkflowDark
                            ? "bg-[#141517]/30 border-slate-800 text-slate-400 hover:text-white hover:bg-[#252830] hover:border-slate-700"
                            : "bg-slate-100 border-slate-200 text-slate-650 hover:bg-slate-200/50 hover:border-slate-300"
                          }`}
                      >
                        {/* Prominent Slide Number Centered */}
                        <span className="font-mono text-lg font-black tracking-tighter">
                          {index + 1}
                        </span>

                        {hasEdits && (
                          <span
                            title="Unsaved Local Edits"
                            className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse shrink-0"
                          />
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const newSlides = generatedSlides.filter(s => s.slideId !== slide.slideId);
                            setGeneratedSlides(newSlides);
                            if (isSelected && newSlides.length > 0) {
                              const sibling = newSlides.find(s => s.moduleId === slide.moduleId) || newSlides[0];
                              setSelectedSlideId(sibling.slideId);
                            }
                            showToast("info", `Removed slide #${index + 1} locally.`);
                          }}
                          className="absolute top-1 right-1 p-0.5 text-slate-500 hover:text-red-500 rounded hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                          title="Delete slide locally"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Viewport Sizer Controls */}
              <div className={`flex p-1 rounded-lg border shadow-sm select-none shrink-0 ${theme === "dark" ? "bg-slate-950/40 border-slate-700" : "bg-slate-100 border-slate-200"}`}>
                {[
                  { id: "mobile", label: "Mobile", icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg> },
                  { id: "tablet", label: "Tablet", icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><rect x="4" y="3" width="16" height="18" rx="2" ry="2"></rect><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> },
                  { id: "pc", label: "Desktop PC", icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg> }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setViewportSize(item.id as ViewportSize)}
                    title={item.label}
                    className={`flex items-center justify-center p-1.5 rounded-md transition-all ${viewportSize === item.id
                      ? "bg-teal-500/25 text-[#2dd4bf] border border-[#2dd4bf]/45"
                      : isWorkflowDark
                        ? "text-slate-400 border border-transparent hover:text-white"
                        : "text-slate-500 border border-transparent hover:text-brand-navy"
                      }`}
                  >
                    {item.icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Split View Editor & Viewport / Selector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

              {/* Editor Panel (4 cols) */}
              <div className={`lg:col-span-4 border p-5 rounded-xl shadow-sm flex flex-col justify-between min-h-[580px] max-h-[580px] overflow-y-auto scrollbar-thin ${workflowPanelClass}`}>
                {activeSlide ? (
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      {/* Slide Navigation */}
                      {renderSlideNavigation()}

                      {/* Edit Form */}
                      <div className="space-y-3">
                        <div>
                          <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                            Slide Title
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={activeSlide.title}
                            onChange={(e) => handleSlideEdit(activeSlide.slideId, "title", e.target.value)}
                            onFocus={() => setFocusedField("title")}
                            onBlur={() => setFocusedField(null)}
                            className={`w-full h-8 px-2.5 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-teal ${workflowFieldClass}`}
                          />
                          {focusedField === "title" && (
                            <div className="text-right text-[8px] text-slate-500 mt-0.5 font-mono">
                              {(activeSlide.title || "").length} / 80
                            </div>
                          )}
                        </div>

                        <div>
                          <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                            Learning Point
                          </label>
                          <textarea
                            rows={2}
                            maxLength={240}
                            value={activeSlide.learningPoint}
                            onChange={(e) => handleSlideEdit(activeSlide.slideId, "learningPoint", e.target.value)}
                            onFocus={() => setFocusedField("learningPoint")}
                            onBlur={() => setFocusedField(null)}
                            className={`w-full p-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-teal resize-none ${workflowFieldClass}`}
                          />
                          {focusedField === "learningPoint" && (
                            <div className="text-right text-[8px] text-slate-500 mt-0.5 font-mono">
                              {(activeSlide.learningPoint || "").length} / 240
                            </div>
                          )}
                        </div>

                        <div>
                          <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                            Content Intent / Guidelines
                          </label>
                          <textarea
                            rows={2}
                            maxLength={320}
                            value={activeSlide.contentIntent}
                            onChange={(e) => handleSlideEdit(activeSlide.slideId, "contentIntent", e.target.value)}
                            onFocus={() => setFocusedField("contentIntent")}
                            onBlur={() => setFocusedField(null)}
                            className={`w-full p-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-teal resize-none ${workflowFieldClass}`}
                          />
                          {focusedField === "contentIntent" && (
                            <div className="text-right text-[8px] text-slate-500 mt-0.5 font-mono">
                              {(activeSlide.contentIntent || "").length} / 320
                            </div>
                          )}
                        </div>

                        <div>
                          <label className={`text-[10px] font-bold uppercase block mb-1 ${workflowLabelClass}`}>
                            Learning Importance
                          </label>
                          <select
                            value={activeSlide.learningImportance}
                            onChange={(e) => handleSlideEdit(activeSlide.slideId, "learningImportance", e.target.value as Importance)}
                            className={`w-full h-8 px-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-teal ${workflowFieldClass}`}
                          >
                            <option value="critical">Critical</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>

                        {/* Slide Specifications Header (Moved to bottom of container) */}
                        <div className="mt-6 pt-4 border-t border-slate-700/25 mb-2 pb-1">
                          <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                            Slide Specifications
                          </span>
                          <h3 className={`text-xs font-black mt-1 ${workflowHeadingClass}`}>
                            {activeSlide.templateId} &mdash; {
                              activeSlide.templateId.startsWith("IT")
                                ? "Interaction"
                                : "Learning"
                            }
                          </h3>
                        </div>

                        {/* Collapsible details sections */}
                        <div className="text-xs pt-1">
                          {renderSlideDetailsCollapse(activeSlide)}
                        </div>
                      </div>
                    </div>

                    {/* Sticky Footer Bar inside Editor Column */}
                    <div className="border-t border-slate-700/25 pt-3 mt-4 space-y-2">
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span>Total Structure:</span>
                        <span className={`font-semibold ${workflowHeadingClass}`}>
                          {totalSlides} slides ({totalTopics} topics)
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        {slideBlueprintStatus !== "APPROVED" && selectedModuleId && (
                          <button
                            type="button"
                            onClick={() => handleRegenerateSubModule(selectedModuleId)}
                            className={`w-full py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${theme === "dark"
                              ? "border-teal-500/30 text-teal-400 hover:text-teal-350 hover:border-teal-500 bg-teal-950/15"
                              : "border-[#0f3057]/20 text-[#0f3057] hover:text-[#0b223f] hover:border-[#0f3057]/40 bg-[#0f3057]/5"
                              }`}
                          >
                            <RefreshCw size={12} />
                            Regenerate Sub-module
                          </button>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setIsRejectionModalOpen(true)}
                            className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold transition-all ${theme === "dark"
                              ? "border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white"
                              : "border-slate-200 hover:bg-slate-50 text-slate-655 hover:text-slate-855"
                              }`}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={slideBlueprintStatus === "APPROVED"}
                            onClick={async () => {
                              try {
                                showToast("info", "Submitting approval for slide blueprint plan...");
                                const editsPayload = generatedSlides.map((s) => ({
                                  slideId: s.slideId,
                                  title: s.title,
                                  learningPoint: s.learningPoint,
                                  contentIntent: s.contentIntent,
                                  learningImportance: s.learningImportance
                                }));
                                await approveSlideBlueprintStub(slideBlueprintId!, editsPayload);
                                setSlideBlueprintStatus("APPROVED");
                                showToast("success", "Successfully approved slide blueprint plan! Ready to generate content.");
                              } catch (err: unknown) {
                                const msg = err instanceof Error ? err.message : "Failed to approve slide blueprint.";
                                showToast("error", msg);
                              }
                            }}
                            className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all ${slideBlueprintStatus === "APPROVED"
                              ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                              : "bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/10"
                              }`}
                          >
                            {slideBlueprintStatus === "APPROVED" ? "Approved ✓" : "Approve Plan"}
                          </button>
                        </div>

                        {(slideBlueprintStatus === "PENDING_REVIEW" || slideBlueprintStatus === "APPROVED") && (
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="w-full py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-teal-500/10 transition-all cursor-pointer"
                          >
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                            Download PDF
                          </button>
                        )}

                        {slideBlueprintStatus === "APPROVED" && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                showToast("info", "Compiling learner-facing slide content...");
                                setIsCompilingRuntime(true);
                                setGenStage("runtimes");
                                setSlideRuntimeProgress(null);
                                const runtimeResult = await initiateSlideRuntime(slideBlueprintId!);
                                setSlideRuntimeId(runtimeResult.slideRuntimeId);
                                setSlideRuntimeStatus("GENERATING");
                              } catch (err: unknown) {
                                const msg = err instanceof Error ? err.message : "Failed to generate runtime slides.";
                                showToast("error", msg);
                              }
                            }}
                            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-1.5"
                          >
                            <Sparkles size={14} className="fill-current text-white animate-pulse" />
                            Generate Slide Content
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      {selectedModuleId && (() => {
                        const selectedSubMod = modulesDraft.find((m) => m.moduleId === selectedModuleId);
                        const isFailed = slideBlueprintProgress?.failedBatchIds?.includes(selectedModuleId);
                        if (!selectedSubMod) return null;
                        return (
                          <div className="space-y-4">
                            <div className="border-b pb-2 border-slate-700/25">
                              <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">Selected Sub-module</span>
                              <h3 className={`text-xs font-bold mt-1 ${workflowHeadingClass}`}>{selectedSubMod.title}</h3>
                            </div>
                            
                            {isFailed ? (
                              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-300 space-y-2">
                                <div className="flex items-center gap-2 font-bold text-red-400">
                                  <AlertCircle size={16} />
                                  <span>Generation Failed</span>
                                </div>
                                <p className="leading-relaxed">
                                  This sub-module failed to generate slides because of a generation error or API timeout.
                                </p>
                              </div>
                            ) : (
                              <p className="text-xs text-text-muted leading-relaxed">
                                No slides generated for this sub-module. Try regenerating it.
                              </p>
                            )}

                            {slideBlueprintStatus !== "APPROVED" && (
                              <button
                                type="button"
                                onClick={() => handleRegenerateSubModule(selectedModuleId)}
                                className="w-full py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-teal-500/10 transition-all"
                              >
                                <RefreshCw size={14} />
                                Regenerate Sub-module
                              </button>
                            )}
                          </div>
                        );
                      })()}
                      {!selectedModuleId && (
                        <div className="text-center py-10 text-xs text-text-muted">
                          No sub-module selected. Select a sub-module on the left.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Viewport Live Preview (8 cols) */}
              <div
                ref={containerRef}
                className="lg:col-span-8 flex flex-col items-center justify-center p-3 border border-slate-700/20 rounded-xl bg-slate-950/15 min-h-[580px] max-h-[580px] relative overflow-hidden"
              >
                {activeSlide && (
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(true)}
                    className="absolute top-4 right-4 z-40 p-2.5 rounded-lg border shadow-lg transition-all flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 bg-slate-900 border-slate-750 text-teal-400 hover:text-teal-350 hover:bg-slate-800"
                    title="Fullscreen Review"
                  >
                    <Maximize2 size={16} />
                  </button>
                )}
                {activeSlide ? (
                  <div className="w-full h-full flex items-center justify-center p-2">
                    {getDeviceFrameWrapper(renderSlidePreview(activeSlide))}
                  </div>
                ) : (
                  <span className="text-xs text-text-muted">Select a slide to preview</span>
                )}
              </div>

            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const handleSlideEdit = <TField extends keyof GeneratedSlide>(
    slideId: string,
    field: TField,
    value: GeneratedSlide[TField]
  ) => {
    setGeneratedSlides(prev => prev.map(slide => {
      if (slide.slideId === slideId) {
        return { ...slide, [field]: value };
      }
      return slide;
    }));
    setEditedSlideIds(prev => {
      const next = new Set(prev);
      next.add(slideId);
      return next;
    });
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectionNotes.trim()) {
      setRejectionError("Please provide rejection notes describing what should change in the slide plan.");
      return;
    }
    setRejectionError(null);
    setIsSubmittingRejection(true);
    try {
      if (!slideBlueprintId) {
        setRejectionError("Slide blueprint is not available yet. Please generate slides first.");
        setIsSubmittingRejection(false);
        return;
      }
      showToast("info", "Redesigning slide plan with your feedback...");
      const result = await rejectSlideBlueprintStub(slideBlueprintId, rejectionNotes);
      setSlideBlueprintStatus(result.status);
      setSlideBlueprintId(result.slideBlueprintId);
      // Clean up rejection states
      setRejectionNotes("");
      setIsRejectionModalOpen(false);
      setIsGeneratingSlides(true);
      setPollIntervalActive(true);
      setElapsedTime(0);
      setSlideBlueprintProgress(null);
      setSlideGenerationStartedAt(Date.now());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reject slide blueprint.";
      if (msg === "MAX_REROLL_LIMIT_REACHED") {
        setRejectionError("The maximum number of re-plans has been reached for this module. Contact support or restart generation.");
      } else {
        setRejectionError(msg);
      }
    } finally {
      setIsSubmittingRejection(false);
    }
  };

  const isTemplateSubmenuOpen = sidebarMode === "templates" && genStage === "templates";
  const showWorkflowSecondarySidebar = genStage === "modules" || genStage === "slides" || isGeneratingSlides;
  const showSecondarySidebar = isTemplateSubmenuOpen || showWorkflowSecondarySidebar;

  return (
    <>
      {introStage !== "complete" && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden studio-animated-bg ${introStage === "exiting-bg" ? "studio-bg-exit" : ""
            }`}
        >
          {/* Radial overlay for vignette depth */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)] pointer-events-none z-0" />

          {introStage !== "exiting-bg" && (
            /* Persistent Outer Container */
            <div
              className={`relative z-10 flex flex-col items-center justify-center border-2 border-white/30 rounded-[32px] overflow-hidden p-6 md:p-8 ${introStage === "exiting-rect" ? "studio-rect-exit" : ""
                }`}
              style={{
                width: "95vw",
                maxWidth: isExpanded ? "800px" : "480px",
                minHeight: "480px",
                transformOrigin: "center",
                animation: (introStage === "animating" || introStage === "interactive" || introStage === "exiting-cards")
                  ? "studio-crt-reveal 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.5s both"
                  : undefined,
                perspective: "1000px",
                transition: "max-width 800ms cubic-bezier(0.25, 1, 0.5, 1)",
              }}
            >
              {/* Layer 1: Rich Mid-Dark Gradient (Base Layer) */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#142654]/90 via-[#0d3652]/85 to-[#0a3f45]/90 backdrop-blur-2xl z-0" />

              {/* Layer 2: Dark Overlay Gradient (Overlay Layer that fades out over 800ms) */}
              <div
                className={`absolute inset-0 backdrop-blur-md z-0 transition-opacity duration-[800ms] ease-in-out ${isLighterBg ? "opacity-0 pointer-events-none" : "opacity-100"
                  }`}
                style={{
                  backgroundColor: "#02050e",
                  boxShadow: "inset 0 0 80px rgba(30, 144, 255, 0.3), inset 0 0 30px rgba(0, 191, 255, 0.15)",
                }}
              />

              {/* Inner gold edge reflection */}
              <div className="pointer-events-none absolute inset-0 border border-transparent bg-gradient-to-br from-[#d4af37]/20 via-transparent to-[#d4af37]/10 opacity-30 z-10" />

              {introStage === "animating" ? (
                /* Stage 1: Epic Logo container fading in, beating, and fading out */
                <div
                  className="relative z-10"
                  style={{
                    width: "196px",
                    height: "256.7px",
                    willChange: "transform",
                    animation: "studio-logo-spin-fade 1.9s cubic-bezier(0.25, 1, 0.5, 1) 1s both",
                  }}
                >
                  <img
                    src="/branding/euclid-logo.svg"
                    alt="EuclidPro Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                /* Stage 2: Separate Glassmorphic Cards inside the same outline container */
                introStage !== "exiting-rect" && (
                  <div className={`flex flex-col md:flex-row gap-6 w-full justify-center items-center relative z-10 ${introStage === "exiting-cards" ? "studio-cards-exit" : "animate-in fade-in duration-500"
                    }`}>
                    {/* Card 1: Edit Existing Course */}
                    <button
                      onClick={handleSelectOption}
                      className="group relative flex flex-col items-center justify-center p-6 w-full md:w-80 h-80 rounded-2xl border-4 border-white/20 bg-gradient-to-br from-[#1f3054]/85 to-[#134954]/85 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-[#d4af37]/65 hover:shadow-[0_0_35px_rgba(212,175,55,0.25)] overflow-hidden"
                      style={{
                        animation: "studio-card-in-left 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards"
                      }}
                    >
                      {/* Radial hover glow */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.15),transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                      {/* Content */}
                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="mb-4 p-4 rounded-xl bg-white/5 border-2 border-white/10 group-hover:border-[#d4af37]/35 group-hover:bg-[#d4af37]/10 transition-all duration-300">
                          <Edit className="text-[#d4af37] transition-transform duration-300 group-hover:scale-110" size={36} />
                        </div>
                        <h3 className="font-display text-lg font-bold tracking-wider text-white group-hover:text-[#d4af37] transition-colors duration-300">
                          Edit Existing Course
                        </h3>
                        <p className="mt-3 text-xs text-gray-300 group-hover:text-white transition-colors duration-300 leading-relaxed">
                          Select, modify, and refine your existing modules. Add modules, lessons, or edit details.
                        </p>
                      </div>

                      {/* Subtle bottom border accent */}
                      <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-r from-transparent via-[#d4af37]/45 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                    </button>

                    {/* Card 2: Create New Course */}
                    <button
                      onClick={handleSelectOption}
                      className="group relative flex flex-col items-center justify-center p-6 w-full md:w-80 h-80 rounded-2xl border-4 border-white/20 bg-gradient-to-br from-[#1f3054]/85 to-[#134954]/85 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/65 hover:shadow-[0_0_35px_rgba(16,185,129,0.25)] overflow-hidden"
                      style={{
                        animation: "studio-card-in-right 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards"
                      }}
                    >
                      {/* Radial hover glow */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.15),transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                      {/* Content */}
                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="mb-4 p-4 rounded-xl bg-white/5 border-2 border-white/10 group-hover:border-emerald-400/35 group-hover:bg-emerald-500/10 transition-all duration-300">
                          <PlusCircle className="text-emerald-400 transition-transform duration-300 group-hover:scale-110" size={36} />
                        </div>
                        <h3 className="font-display text-lg font-bold tracking-wider text-white group-hover:text-emerald-400 transition-colors duration-300">
                          Create New Course
                        </h3>
                        <p className="mt-3 text-xs text-gray-300 group-hover:text-white transition-colors duration-300 leading-relaxed">
                          Start building a new course from scratch. Add modules, lessons, assessments, and configure settings.
                        </p>
                      </div>

                      {/* Subtle bottom border accent */}
                      <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-r from-transparent via-emerald-400/45 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                    </button>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}

      <main id="main-app-container" className={`h-screen font-body antialiased relative overflow-hidden transition-colors duration-500 ${theme === "dark" ? "bg-[#141517] text-white" : "bg-[#f1f5f9] text-brand-navy"
        }`}>

        <div className="relative z-10 flex flex-col h-screen">
          <ToastContainer toasts={toasts} onClose={dismissToast} />

          {/* Unified Studio Header */}
          <header className={`sticky top-0 z-40 border-b-2 transition-all duration-500 ${theme === "dark"
            ? "border-slate-700 bg-[#0b1226]"
            : "border-slate-200 bg-white"
            }`}>
            <div className="w-full flex h-16 items-center justify-between gap-4 px-6 md:px-8">

              {/* Brand Section */}
              <div className="flex min-w-0 items-center gap-3 shrink-0">
                <div className={`relative h-10 w-9 shrink-0 p-1 border rounded-lg flex items-center justify-center transition-colors duration-500 ${theme === "dark"
                  ? "bg-[#161822] border-slate-700"
                  : "bg-slate-50 border-slate-200"
                  }`}>
                  <img
                    src="/branding/euclid-logo.svg"
                    alt="EuclidPro logo"
                    className="w-full h-full object-contain p-0.5"
                  />
                </div>

                <h1 className="font-display text-base font-black tracking-tighter md:text-lg transition-all duration-500 leading-none flex items-center select-none">
                  <span className={theme === "dark" ? "text-white" : "text-slate-900"}>Euclid</span>
                  <span className={theme === "dark" ? "text-teal-400" : "text-teal-600"}>Pro</span>
                  <span className={`ms-1.5 ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>Studio</span>
                </h1>
              </div>

              {/* Center Quick Search (⌘K Badge) */}
              <div className="hidden md:flex relative max-w-md w-full mx-auto">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search size={14} />
                </div>
                <button
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className={`w-full flex items-center justify-between text-left px-9 py-1.5 rounded-lg border text-xs transition-all duration-300 ${theme === "dark"
                    ? "border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700 text-slate-400"
                    : "border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-500"
                    }`}
                >
                  <span>Search Studio templates, actions...</span>
                  <span className={`flex items-center gap-0.5 border rounded px-1.5 py-0.5 text-[9px] font-mono leading-none ${theme === "dark"
                    ? "bg-slate-800 text-slate-400 border-slate-700"
                    : "bg-white text-slate-500 border-slate-200"
                    }`}>
                    <Command size={10} /> K
                  </span>
                </button>
              </div>

              {/* Navigation & Theme Switcher Section */}
              <div className="flex items-center gap-3.5 shrink-0">
                {/* User info icon */}
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-300 ${theme === "dark"
                    ? "border-slate-800 text-[#f9e49b] bg-slate-900/50 hover:bg-slate-900 hover:border-slate-700"
                    : "border-slate-200 text-brand-navy bg-slate-50 hover:bg-slate-100 hover:border-slate-300"
                    }`}
                  title={`${displayName} (${role || "Guest"})`}
                >
                  <User size={16} />
                </div>

                {/* Theme Toggle Button */}
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-300 ${theme === "dark"
                    ? "border-slate-800 text-yellow-400 bg-slate-900/50 hover:bg-slate-900 hover:border-slate-700"
                    : "border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100 hover:text-slate-800 hover:border-slate-300"
                    }`}
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                {/* Workspace navigation button */}
                <Link
                  href="/workspace"
                  className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-xs font-bold transition-all duration-300 ${theme === "dark"
                    ? "border-slate-800 text-[#9beaf8] bg-slate-900/50 hover:bg-slate-900 hover:text-white hover:border-slate-700"
                    : "border-slate-200 text-slate-700 bg-white hover:bg-slate-50 hover:text-brand-navy hover:border-slate-300"
                    }`}
                >
                  <ArrowLeft size={14} />
                  Workspace
                </Link>
              </div>

            </div>
          </header>

          {/* Workspace Body with Sidebar */}
          <div className="flex-1 flex relative z-10 h-[calc(100vh-64px)] overflow-hidden min-w-0">
            {/* Collapsible Sidebar */}
            <aside
              className={`relative flex flex-col justify-start py-6 border-r-2 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? "w-16" : "w-64"
                } ${theme === "dark"
                  ? "bg-[#062c33] border-slate-700 text-[#a9d7df]"
                  : "bg-white border-slate-200 text-text-secondary"
                }`}
            >
              {/* Toggle Collapse Button */}
              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className={`absolute -right-3 top-6 z-50 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-300 ${theme === "dark"
                  ? "bg-slate-900 border-slate-700 text-white hover:text-[#2dd4bf] hover:border-[#2dd4bf]"
                  : "bg-white border-slate-200 text-slate-600 hover:text-[#0F3057] hover:border-slate-300"
                  }`}
                aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isSidebarCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
              </button>

              <div className="px-3 space-y-4 pt-1 w-full flex-1 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-3">
                  {sidebarMode === "templates" ? (
                    isSidebarCollapsed ? (
                      <button
                        onClick={closeTemplateSubmenu}
                        className={`w-full flex items-center justify-center p-2.5 rounded-lg border transition-all ${theme === "dark"
                          ? "border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900/45"
                          : "border-slate-200 text-slate-600 hover:text-[#0f3057] hover:bg-slate-100"
                          }`}
                        aria-label="Back to Studio stage menu"
                      >
                        <ArrowLeft size={14} />
                      </button>
                    ) : (
                      <div className="space-y-4 pt-3 border-t border-color-border-subtle">
                        <button
                          onClick={closeTemplateSubmenu}
                          className={`w-full flex items-center gap-2 p-2 rounded-lg border text-xs font-bold transition-all ${theme === "dark"
                            ? "border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900/45"
                            : "border-slate-200 text-slate-600 hover:text-[#0f3057] hover:bg-slate-100"
                            }`}
                        >
                          <ArrowLeft size={14} className="shrink-0" />
                          <span>Back</span>
                        </button>

                        <div className="flex items-center gap-2 px-1 pb-2 select-none border-b border-color-border-subtle">
                          <FileText size={14} className="text-teal-400" />
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${theme === "dark" ? "text-slate-300" : "text-slate-700"
                            }`}>
                            Template
                          </span>
                        </div>

                        {/* 1. Theme Preset */}
                        <div className="space-y-1.5">
                          <label className={`text-[10px] font-bold uppercase tracking-wider block pb-1 border-b border-color-border-subtle ${theme === "dark" ? "text-slate-400" : "text-slate-500"
                            }`}>
                            Theme Preset
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {(["corporate-light", "corporate-dark"] as const).map((themeId) => {
                              const preset = ThemeRegistry[themeId];
                              const isActive = selectedThemeId === themeId;
                              const Icon = preset.previewMetadata?.isDark ? Moon : Sun;

                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => setSelectedThemeId(preset.id)}
                                  className={`min-h-[68px] rounded-lg border p-2 text-left transition-all focus:outline-none focus:ring-1 focus:ring-teal-500 ${isActive
                                    ? theme === "dark"
                                      ? "border-teal-500 bg-teal-950/25 text-white shadow-sm shadow-teal-950/20"
                                      : "border-brand-teal bg-slate-100 text-[#0f3057] shadow-sm"
                                    : theme === "dark"
                                      ? "border-slate-800 bg-slate-900/10 text-slate-400 hover:border-slate-700 hover:bg-slate-900/35 hover:text-slate-200"
                                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0f3057]"
                                    }`}
                                  aria-pressed={isActive}
                                >
                                  <span className="flex items-center gap-2">
                                    <Icon size={14} className={isActive ? "text-teal-400" : ""} />
                                    <span className="text-xs font-bold">{preset.name}</span>
                                  </span>
                                  <span className={`mt-1 block text-[10px] leading-snug ${theme === "dark"
                                    ? isActive ? "text-slate-300" : "text-slate-500"
                                    : isActive ? "text-slate-600" : "text-slate-500"
                                    }`}>
                                    {preset.previewMetadata?.isDark ? "Dark preview" : "Light preview"}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 2. Color Palette */}
                        <div className="space-y-1.5">
                          <label className={`text-[10px] font-bold uppercase tracking-wider block pb-1 border-b border-color-border-subtle ${theme === "dark" ? "text-slate-400" : "text-slate-500"
                            }`}>
                            Colour Palette
                          </label>
                          <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                            {Object.keys(customPalettes).map((pId) => {
                              const palette = customPalettes[pId];
                              const isActive = selectedPaletteId === pId;
                              return (
                                <div
                                  key={pId}
                                  className={`flex items-center justify-between p-2 rounded-lg border transition-all ${isActive
                                    ? theme === "dark"
                                      ? "bg-teal-950/25 border-teal-500/70 text-white"
                                      : "bg-slate-100 border-brand-teal text-[#0f3057]"
                                    : theme === "dark"
                                      ? "bg-slate-900/10 border-slate-800 text-slate-400 hover:bg-slate-900/35 hover:text-slate-200"
                                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#0f3057]"
                                    }`}
                                >
                                  <button
                                    onClick={() => setSelectedPaletteId(pId)}
                                    className="flex-1 flex items-center gap-2 text-left focus:outline-none focus:ring-1 focus:ring-teal-500 rounded-lg py-0.5"
                                    aria-label={`Select ${pId} color palette`}
                                  >
                                    <div className={`w-3 h-3 rounded-full border flex items-center justify-center shrink-0 ${isActive
                                      ? "border-teal-400 bg-teal-500 text-slate-950"
                                      : theme === "dark" ? "border-slate-700 bg-slate-900" : "border-slate-300 bg-white"
                                      }`}>
                                      {isActive && <div className="w-1 h-1 rounded-full bg-white" />}
                                    </div>

                                    <div className="min-w-0 ml-1.5">
                                      <span className="text-[10px] font-bold capitalize block leading-none">{pId}</span>
                                      <div className="flex items-center gap-1 mt-1">
                                        <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: palette.primary }} title="Accent" />
                                        <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: palette.heading }} title="Heading" />
                                        <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: palette.text }} title="Text" />
                                        <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: palette.background }} title="Background" />
                                        <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: palette.card }} title="Card/Surface" />
                                      </div>
                                    </div>
                                  </button>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingPaletteId(pId);
                                    }}
                                    className={`p-1 rounded-md border transition-colors shrink-0 ${theme === "dark"
                                      ? "border-slate-800 hover:border-slate-600 hover:bg-slate-800 text-slate-400 hover:text-white"
                                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-slate-500 hover:text-[#0f3057]"
                                      }`}
                                    title={`Configure ${pId} Palette Colors`}
                                    aria-label={`Configure ${pId} palette colors`}
                                  >
                                    <Settings size={10} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Background Style */}
                        <div className="space-y-1.5">
                          <label className={`text-[10px] font-bold uppercase tracking-wider block pb-1 border-b border-color-border-subtle ${theme === "dark" ? "text-slate-400" : "text-slate-500"
                            }`}>
                            Background Style
                          </label>
                          <div className="grid grid-cols-2 gap-1">
                            {[
                              { id: "solid", name: "Solid" },
                              { id: "gradient", name: "Gradient" },
                              { id: "glass", name: "Glass" },
                              { id: "pattern", name: "Pattern" },
                            ].map((bgStyle) => {
                              const isActive = selectedBgStyleType === bgStyle.id;
                              return (
                                <button
                                  key={bgStyle.id}
                                  onClick={() => setSelectedBgStyleType(bgStyle.id as BackgroundType)}
                                  className={`py-1 rounded-md border text-[10px] font-semibold text-center transition-all ${isActive
                                    ? theme === "dark"
                                      ? "bg-teal-950/40 text-white border-teal-500 shadow-sm"
                                      : "bg-slate-200/60 text-[#0f3057] border-brand-teal"
                                    : theme === "dark"
                                      ? "bg-slate-900/20 text-slate-400 border-slate-800/80 hover:bg-slate-900/50 hover:text-white"
                                      : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-[#0f3057]"
                                    }`}
                                >
                                  {bgStyle.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 4. Background Artifacts */}
                        <div className="space-y-1.5">
                          <label className={`text-[10px] font-bold uppercase tracking-wider block pb-1 border-b border-color-border-subtle ${theme === "dark" ? "text-slate-400" : "text-slate-500"
                            }`}>
                            Background Artifact
                          </label>
                          <div className="space-y-1.5 pr-1">
                            {[
                              { id: "none" as const, name: "None", icon: EyeOff, desc: "Clean canvas" },
                              { id: "leaves" as const, name: "Leaves", icon: Leaf, desc: "Organic foliage" },
                              { id: "autumn" as const, name: "Tribal", icon: Sparkles, desc: "Symmetric geometries" },
                              { id: "abstract" as const, name: "Abstract", icon: Waves, desc: "Layered creative waves" },
                              { id: "corporate" as const, name: "Corporate", icon: Boxes, desc: "Executive grid lines" },
                              { id: "modern" as const, name: "Modern", icon: Cpu, desc: "HUD grid & tech stars" },
                            ].map((bgStyle) => {
                              const isActive = selectedBgStyle === bgStyle.id;
                              const Icon = bgStyle.icon;
                              return (
                                <button
                                  key={bgStyle.id}
                                  onClick={() => setSelectedBgStyle(bgStyle.id)}
                                  className={`w-full flex items-center gap-2 p-2 rounded-lg border text-left transition-all ${isActive
                                    ? theme === "dark"
                                      ? "bg-teal-950/25 border-teal-500/70 text-white"
                                      : "bg-slate-100 border-brand-teal text-[#0f3057]"
                                    : theme === "dark"
                                      ? "bg-slate-900/10 border-slate-800 text-slate-400 hover:bg-slate-900/35 hover:text-slate-200"
                                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#0f3057]"
                                    }`}
                                  aria-label={`Select ${bgStyle.name} Background Style`}
                                >
                                  <div className={`w-3 h-3 rounded-full border flex items-center justify-center shrink-0 ${isActive
                                    ? "border-teal-400 bg-teal-500 text-slate-950"
                                    : theme === "dark" ? "border-slate-700 bg-slate-900" : "border-slate-300 bg-white"
                                    }`}>
                                    {isActive && <div className="w-1 h-1 rounded-full bg-white" />}
                                  </div>

                                  <div className={`p-1 rounded-md border shrink-0 ${isActive
                                    ? "bg-teal-500/15 border-teal-500/30 text-teal-400"
                                    : theme === "dark" ? "bg-slate-900/55 border-slate-800 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-400"
                                    }`}>
                                    <Icon size={10} />
                                  </div>

                                  <div className="min-w-0 ml-1.5">
                                    <span className="text-[10px] font-bold block leading-none">{bgStyle.name}</span>
                                    <span className="text-[8px] text-slate-500 block truncate mt-0.5">{bgStyle.desc}</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  ) : (
                    <>
                      <div className="flex items-center gap-2 px-1 pb-1 select-none border-b border-color-border-subtle">
                        <Cpu size={14} className="text-teal-400 shrink-0" />
                        {!isSidebarCollapsed && (
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${theme === "dark" ? "text-slate-300" : "text-[#0f3057]"}`}>
                            AI Architect
                          </span>
                        )}
                      </div>

                      {/* Stage 1: Template */}
                      <button
                        onClick={openTemplateSubmenu}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-xs font-semibold transition-default text-left ${genStage === "templates"
                          ? theme === "dark"
                            ? "bg-teal-500/25 text-white border border-teal-500/40"
                            : "bg-[#0f3057] text-white"
                          : theme === "dark"
                            ? "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                            : "text-slate-700 hover:bg-slate-100"
                          }`}
                      >
                        <FileText size={14} className="shrink-0 text-teal-400" />
                        {!isSidebarCollapsed && <span className="truncate">Template</span>}
                      </button>

                      {/* Stage 2: Course Details */}
                      <button
                        onClick={() => {
                          setSidebarMode("main");
                          setGenStage("details");
                        }}
                        disabled={!isCourseDetailsEnabled}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-xs font-semibold transition-default text-left ${!isCourseDetailsEnabled
                          ? "opacity-40 cursor-not-allowed text-slate-500"
                          : genStage === "details"
                            ? theme === "dark"
                              ? "bg-teal-500/25 text-white border border-teal-500/40"
                              : "bg-[#0f3057] text-white"
                            : theme === "dark"
                              ? "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                              : "text-slate-700 hover:bg-slate-100"
                          }`}
                      >
                        <Settings size={14} className={`shrink-0 ${isCourseDetailsEnabled ? "text-amber-400" : ""}`} />
                        {!isSidebarCollapsed && <span className="truncate">Course Details</span>}
                      </button>

                      {/* Stage 3: Modules */}
                      <button
                        onClick={() => {
                          if (blueprint) {
                            setSidebarMode("main");
                            setGenStage("modules");
                          }
                        }}
                        disabled={!blueprint}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-xs font-semibold transition-default text-left ${!blueprint
                          ? "opacity-40 cursor-not-allowed text-slate-500"
                          : genStage === "modules"
                            ? theme === "dark"
                              ? "bg-teal-500/25 text-white border border-teal-500/40"
                              : "bg-[#0f3057] text-white"
                            : theme === "dark"
                              ? "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                              : "text-slate-700 hover:bg-slate-100"
                          }`}
                      >
                        <Layers size={14} className={`shrink-0 ${blueprint ? "text-teal-400" : ""}`} />
                        {!isSidebarCollapsed && <span className="truncate">Modules</span>}
                      </button>

                      {/* Stage 4: Slides */}
                      <button
                        onClick={() => {
                          if (generatedSlides.length > 0) {
                            setSidebarMode("main");
                            setGenStage("slides");
                          }
                        }}
                        disabled={generatedSlides.length === 0}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-xs font-semibold transition-default text-left ${generatedSlides.length === 0
                          ? "opacity-40 cursor-not-allowed text-slate-500"
                          : genStage === "slides"
                            ? theme === "dark"
                              ? "bg-teal-500/25 text-white border border-teal-500/40"
                              : "bg-[#0f3057] text-white"
                            : theme === "dark"
                              ? "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                              : "text-slate-700 hover:bg-slate-100"
                          }`}
                      >
                        <Sparkles size={14} className={`shrink-0 ${generatedSlides.length > 0 ? "text-emerald-400" : ""}`} />
                        {!isSidebarCollapsed && <span className="truncate">Slides</span>}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Sidebar-local popover panel for color palette config */}
              {editingPaletteId && (() => {
                const pId = editingPaletteId;
                return (
                  <div
                    className={`absolute inset-0 z-50 flex flex-col p-4 overflow-y-auto ${theme === "dark" ? "bg-[#062c33] text-[#a9d7df]" : "bg-white text-slate-700 border-r border-slate-200"
                      }`}
                    style={{ animation: "slideInLeft 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}
                  >
                    <div className={`flex items-center justify-between pb-3 border-b mb-4 ${theme === "dark" ? "border-slate-800" : "border-slate-150"
                      }`}>
                      <div className="flex items-center gap-2">
                        <Palette size={14} className="text-teal-400" />
                        <span className="text-xs font-extrabold uppercase tracking-wider block">
                          Edit {pId} Palette
                        </span>
                      </div>
                      <button
                        onClick={() => setEditingPaletteId(null)}
                        className={`p-1 rounded-lg border transition-all ${theme === "dark"
                          ? "border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900"
                          : "border-slate-200 text-slate-500 hover:text-[#0f3057] hover:bg-slate-100"
                          }`}
                        title="Close Customizer"
                        aria-label="Close color customizer"
                      >
                        <X size={12} />
                      </button>
                    </div>

                    <div className="space-y-3.5 flex-1 pr-1 overflow-y-auto">
                      {/* Background Base Switcher */}
                      <div className="space-y-1.5 pb-2.5 border-b border-slate-800/40">
                        <label className="text-[10px] font-bold uppercase tracking-wider block select-none">
                          Background Base
                        </label>
                        <div className={`flex rounded-lg p-1 text-[10px] font-bold select-none border ${theme === "dark"
                          ? "bg-slate-900/60 border-slate-800"
                          : "bg-slate-100 border-slate-200"
                          }`}>
                          <button
                            onClick={() => {
                              setCustomPalettes(prev => ({
                                ...prev,
                                [pId]: {
                                  ...prev[pId],
                                  bgType: "solid"
                                }
                              }));
                            }}
                            className={`flex-1 py-1 rounded text-center transition-all ${(customPalettes[pId]?.bgType || "solid") === "solid"
                              ? theme === "dark"
                                ? "bg-teal-500/25 text-[#2dd4bf] border border-[#2dd4bf]/20 shadow-sm"
                                : "bg-[#0f3057] text-white border border-[#0f3057]/20 shadow-sm"
                              : theme === "dark" ? "text-slate-400 hover:text-slate-200" : "text-slate-600 hover:text-slate-900"
                              }`}
                          >
                            Solid
                          </button>
                          <button
                            onClick={() => {
                              setCustomPalettes(prev => ({
                                ...prev,
                                [pId]: {
                                  ...prev[pId],
                                  bgType: "gradient"
                                }
                              }));
                            }}
                            className={`flex-1 py-1 rounded text-center transition-all ${(customPalettes[pId]?.bgType || "solid") === "gradient"
                              ? theme === "dark"
                                ? "bg-teal-500/25 text-[#2dd4bf] border border-[#2dd4bf]/20 shadow-sm"
                                : "bg-[#0f3057] text-white border border-[#0f3057]/20 shadow-sm"
                              : theme === "dark" ? "text-slate-400 hover:text-slate-200" : "text-slate-600 hover:text-slate-900"
                              }`}
                          >
                            Gradient
                          </button>
                        </div>
                      </div>

                      {[
                        { key: "primary" as const, label: "Accent Color", desc: "For buttons, selections, active badges", show: true },
                        { key: "secondary" as const, label: "Accent Secondary", desc: "For secondary active states", show: true },
                        { key: "heading" as const, label: "Heading Color", desc: "For titles and headers", show: true },
                        { key: "text" as const, label: "Body Text Color", desc: "For content text and bullet summaries", show: true },
                        {
                          key: "background" as const,
                          label: "Background Color",
                          desc: "For solid viewport backdrops",
                          show: (customPalettes[pId]?.bgType || "solid") === "solid"
                        },
                        {
                          key: "bgStart" as const,
                          label: "Background Start",
                          desc: "For gradient viewport backdrop starting side",
                          show: (customPalettes[pId]?.bgType || "solid") === "gradient"
                        },
                        {
                          key: "bgEnd" as const,
                          label: "Background End",
                          desc: "For gradient viewport backdrop ending side",
                          show: (customPalettes[pId]?.bgType || "solid") === "gradient"
                        },
                        { key: "card" as const, label: "Surface / Card Color", desc: "For cards and interactive panels", show: true },
                        { key: "border" as const, label: "Border Color", desc: "For divisions and borders", show: true },
                      ].filter(f => f.show).map((field) => {
                        const key = field.key as PaletteColorKey;
                        const val = customPalettes[pId]?.[key] || "#ffffff";
                        return (
                          <div key={field.key} className="space-y-1">
                            <div className="flex justify-between items-center">
                              <label htmlFor={`color-${field.key}`} className="text-[10px] font-bold uppercase tracking-wider block select-none">
                                {field.label}
                              </label>
                              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">{val}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                id={`color-${field.key}`}
                                type="color"
                                value={val}
                                onChange={(e) => {
                                  const newColor = e.target.value;
                                  setCustomPalettes(prev => ({
                                    ...prev,
                                    [pId]: {
                                      ...prev[pId],
                                      [key]: newColor
                                    }
                                  }));
                                }}
                                className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent shrink-0 focus:ring-1 focus:ring-teal-500"
                                aria-label={`Change ${field.label}`}
                              />
                              <span className="text-[10px] text-slate-400 block truncate leading-tight select-none">
                                {field.desc}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className={`pt-3 border-t mt-4 ${theme === "dark" ? "border-slate-800" : "border-slate-150"
                      }`}>
                      <button
                        onClick={() => {
                          const defaults: Record<string, PaletteConfig> = {
                            blue: { primary: "#3b82f6", secondary: "#1d4ed8", heading: "#f9fafb", text: "#9ca3af", background: "#0b0f19", bgType: "solid", bgStart: "#0b0f19", bgEnd: "#1e293b", border: "#374151", card: "#1f2937" },
                            teal: { primary: "#14b8a6", secondary: "#0f766e", heading: "#f9fafb", text: "#a9d7df", background: "#062c33", bgType: "solid", bgStart: "#062c33", bgEnd: "#115e59", border: "#115e59", card: "#112229" },
                            green: { primary: "#10b981", secondary: "#047857", heading: "#f9fafb", text: "#a7f3d0", background: "#022c22", bgType: "solid", bgStart: "#022c22", bgEnd: "#065f46", border: "#065f46", card: "#061f1c" },
                            orange: { primary: "#f97316", secondary: "#c2410c", heading: "#ffffff", text: "#fed7aa", background: "#1c0d02", bgType: "solid", bgStart: "#1c0d02", bgEnd: "#7c2d12", border: "#7c2d12", card: "#271203" },
                            purple: { primary: "#a855f7", secondary: "#7e22ce", heading: "#ffffff", text: "#e9d5ff", background: "#120224", bgType: "solid", bgStart: "#120224", bgEnd: "#581c87", border: "#581c87", card: "#1e053a" },
                            gold: { primary: "#eab308", secondary: "#ca8a04", heading: "#ffffff", text: "#fef08a", background: "#1c1602", bgType: "solid", bgStart: "#1c1602", bgEnd: "#713f12", border: "#713f12", card: "#2d1f03" }
                          };
                          setCustomPalettes(prev => ({
                            ...prev,
                            [pId]: defaults[pId]
                          }));
                        }}
                        className={`w-full text-center py-1.5 rounded-lg border text-[10px] font-bold tracking-wider uppercase transition-colors ${theme === "dark"
                          ? "border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:text-white"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-[#0f3057]"
                          }`}
                        aria-label="Reset colors to defaults"
                      >
                        Reset defaults
                      </button>
                    </div>
                  </div>
                );
              })()}
            </aside>
            {/* Slide Preview / Module Navigation Sidebar (Secondary Sidebar) */}
            <div className={`flex flex-col h-full shrink-0 transition-all duration-300 ease-in-out border-r-2 overflow-y-auto ${!showSecondarySidebar
              ? "w-0 p-0 opacity-0 border-r-0 overflow-hidden pointer-events-none"
              : "w-60 p-4 opacity-100"
              } ${theme === "dark" ? "bg-[#18191c] border-slate-700" : "bg-slate-50 border-slate-200"
              }`}>
              {showWorkflowSecondarySidebar ? (
                <div className="space-y-4">
                  <h3 className={`text-[10px] uppercase font-bold tracking-widest mb-3 select-none ${theme === "dark" ? "text-slate-500" : "text-slate-400"}`}>
                    {genStage === "modules" ? "Modules Blueprint" : "Module Slides"}
                  </h3>

                  {(genStage === "modules" || isGeneratingSlides) && (
                    <div className="space-y-2">
                      {!isGeneratingSlides && (
                        <button
                          onClick={() => {
                            const newId = `module-local-${Date.now()}`;
                            const newMod = {
                              moduleId: newId,
                              title: "New Local Module",
                              learningObjective: "Define module objective here",
                              estimatedMinutes: 15,
                              purpose: "Information",
                              priority: "medium" as const,
                              mandatoryCoverageRefs: []
                            };
                            setModulesDraft(prev => [...prev, newMod]);
                            setSelectedModuleId(newId);
                            showToast("success", "Created a new local module blueprint shell.");
                          }}
                          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 border border-dashed border-teal-500/50 hover:border-teal-500 text-teal-400 bg-teal-500/5 hover:bg-teal-500/10 text-xs font-bold rounded-lg transition-default mb-3"
                        >
                          <Plus size={14} /> Create Module
                        </button>
                      )}
                      {modulesDraft.map((mod, index) => {
                        const isSelected = selectedModuleId === mod.moduleId;
                        const isComplete = slideBlueprintProgress?.completedBatchIds?.includes(mod.moduleId);
                        const isActive = slideBlueprintProgress?.activeBatchIds?.includes(mod.moduleId);
                        const isFailed = slideBlueprintProgress?.failedBatchIds?.includes(mod.moduleId);

                        return (
                          <div key={mod.moduleId} className="group flex items-center gap-1.5 w-full">
                            <button
                              onClick={() => {
                                if (!isGeneratingSlides) {
                                  setSelectedModuleId(mod.moduleId);
                                }
                              }}
                              disabled={isGeneratingSlides}
                              className={`flex-1 text-left p-3 rounded-lg border text-xs font-semibold transition-default truncate ${isSelected
                                ? theme === "dark"
                                  ? "bg-teal-950/25 border-teal-500 text-white"
                                  : "bg-[#0f3057]/5 border-[#0f3057] text-[#0f3057]"
                                : theme === "dark"
                                  ? "bg-slate-900/10 border-slate-800 text-slate-400 hover:bg-slate-900/35 hover:text-slate-200"
                                  : "bg-white border-slate-200 text-slate-655 hover:bg-slate-50"
                                }`}
                            >
                              <div className="flex items-center gap-2 overflow-hidden">
                                {isGeneratingSlides ? (
                                  isFailed ? (
                                    <AlertCircle className="text-red-500 shrink-0" size={14} />
                                  ) : isComplete ? (
                                    <CheckCircle2 className="text-teal-400 shrink-0" size={14} />
                                  ) : isActive ? (
                                    <Loader2 className="animate-spin text-amber-400 shrink-0" size={14} />
                                  ) : (
                                    <span className="h-3.5 w-3.5 rounded-full border border-slate-500 opacity-50 shrink-0" />
                                  )
                                ) : (
                                  <span className="font-mono text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-400 shrink-0">
                                    {String(index + 1).padStart(2, "0")}
                                  </span>
                                )}
                                <span className="truncate">{mod.title}</span>
                              </div>
                            </button>
                            {!isGeneratingSlides && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const newDrafts = modulesDraft.filter(m => m.moduleId !== mod.moduleId);
                                  setModulesDraft(newDrafts);
                                  if (isSelected && newDrafts.length > 0) {
                                    setSelectedModuleId(newDrafts[0].moduleId);
                                  }
                                  showToast("info", `Removed module "${mod.title}" locally.`);
                                }}
                                className="p-2.5 text-slate-500 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors shrink-0"
                                title="Delete module blueprint locally"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {genStage === "slides" && !isGeneratingSlides && (
                    <div className="space-y-2">
                      {modulesDraft.map((mod, index) => {
                        const isSelected = selectedModuleId === mod.moduleId;
                        const isFailed = slideBlueprintProgress?.failedBatchIds?.includes(mod.moduleId);
                        return (
                          <button
                            key={mod.moduleId}
                            onClick={() => {
                              setSelectedModuleId(mod.moduleId);
                              // Auto-select first slide of this module
                              const firstSlide = generatedSlides.find(s => s.moduleId === mod.moduleId);
                              if (firstSlide) {
                                setSelectedSlideId(firstSlide.slideId);
                              } else {
                                setSelectedSlideId(null);
                              }
                            }}
                            className={`w-full text-left p-3 rounded-lg border text-xs font-semibold transition-default ${isSelected
                              ? theme === "dark"
                                ? "bg-teal-950/25 border-teal-500 text-white"
                                : "bg-[#0f3057]/5 border-[#0f3057] text-[#0f3057]"
                              : isFailed
                                ? theme === "dark"
                                  ? "bg-red-950/15 border-red-500/30 text-red-400 hover:bg-red-950/25"
                                  : "bg-red-50 border-red-200 text-red-700 hover:bg-red-100/60"
                                : theme === "dark"
                                  ? "bg-slate-900/10 border-slate-800 text-slate-400 hover:bg-slate-900/35 hover:text-slate-200"
                                  : "bg-white border-slate-200 text-slate-650 hover:bg-slate-50"
                              }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-400">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                <span className="truncate">{mod.title}</span>
                              </div>
                              {isFailed && (
                                <AlertCircle size={14} className="text-red-500 shrink-0 animate-pulse" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : isTemplateSubmenuOpen ? (
                <>
                  <h3 className={`text-[10px] uppercase font-bold tracking-widest mb-3 select-none ${theme === "dark" ? "text-slate-500" : "text-slate-400"
                    }`}>Templates</h3>

                  {/* Category Segmented Selector */}
                  <div className={`flex rounded-lg p-1 text-[10px] font-bold select-none mb-4 border ${theme === "dark"
                    ? "bg-slate-900/60 border-slate-800"
                    : "bg-slate-200/80 border-slate-300"
                    }`}>
                    <button
                      onClick={() => {
                        setSidebarTemplateCategory("learning");
                        setActiveViewerTemplate("T1");
                        handleSelectionMade();
                      }}
                      className={`flex-1 py-1 rounded text-center transition-all ${sidebarTemplateCategory === "learning"
                        ? theme === "dark"
                          ? "bg-teal-500/20 text-[#2dd4bf] border border-[#2dd4bf]/20 shadow-sm"
                          : "bg-[#0f3057] text-white border border-[#0f3057]/20 shadow-sm"
                        : theme === "dark"
                          ? "text-slate-400 hover:text-slate-200"
                          : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                      Learning
                    </button>
                    <button
                      onClick={() => {
                        setSidebarTemplateCategory("interaction");
                        setActiveViewerTemplate("IT1");
                      }}
                      className={`flex-1 py-1 rounded text-center transition-all ${sidebarTemplateCategory === "interaction"
                        ? theme === "dark"
                          ? "bg-teal-500/20 text-[#2dd4bf] border border-[#2dd4bf]/20 shadow-sm"
                          : "bg-[#0f3057] text-white border border-[#0f3057]/20 shadow-sm"
                        : theme === "dark"
                          ? "text-slate-400 hover:text-slate-200"
                          : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                      Interaction
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(sidebarTemplateCategory === "learning"
                      ? getLearningTemplates()
                      : getInteractionTemplates()
                    ).map((tpl) => {
                      const isActive = activeViewerTemplate === tpl.id;
                      const isDark = theme === "dark";
                      const isTemplateDark = isThemePresetDark;
                      const colors = getPaletteColors(activePalette, isTemplateDark);

                      return (
                        <button
                          key={tpl.id}
                          onClick={() => setActiveViewerTemplate(tpl.id)}
                          className={`w-full text-left p-2 rounded-lg border-2 transition-all duration-200 group flex flex-col items-stretch ${isActive
                            ? isDark
                              ? "bg-[#252830] border-teal-500 shadow-md shadow-teal-950/20"
                              : "bg-white border-brand-teal shadow-sm"
                            : isDark
                              ? "bg-[#141517]/50 border-transparent hover:border-slate-700 hover:bg-[#252830]"
                              : "bg-slate-100/50 border-transparent hover:border-slate-200 hover:bg-slate-200/50"
                            }`}
                        >
                          {/* Mini Visual Wireframe preview */}
                          <div className={`w-full h-14 rounded border mb-2 flex items-center justify-center p-1.5 overflow-hidden transition-colors ${isTemplateDark
                            ? "bg-[#1b1b1f] border-slate-950"
                            : "bg-white border-slate-200"
                            }`}>
                            {/* Wireframes for Learning Templates */}
                            {tpl.id === "T1" && (
                              <div className="w-full flex flex-col gap-1.5">
                                <div className={`h-5 rounded flex items-center justify-center ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`}>
                                  <Cpu className={`w-3.5 h-3.5 ${isActive ? colors.text : "text-slate-500"}`} />
                                </div>
                                <div className={`h-1 rounded w-2/3 ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                              </div>
                            )}
                            {tpl.id === "T2" && (
                              <div className="grid grid-cols-2 gap-1 w-full">
                                <div className={`h-5 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                <div className={`h-5 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                <div className={`h-5 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                <div className={`h-5 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                              </div>
                            )}
                            {tpl.id === "T3" && (
                              <div className="grid grid-cols-2 gap-1.5 w-full">
                                <div className={`h-10 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                <div className={`h-10 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                              </div>
                            )}
                            {tpl.id === "T4" && (
                              <div className="flex gap-0.5 items-center w-full justify-between">
                                <div className={`h-8 rounded-sm flex-1 ${isTemplateDark ? "bg-slate-850" : "bg-slate-100"}`} />
                                <span className="text-[6px] text-slate-500 font-bold">→</span>
                                <div className={`h-8 rounded-sm flex-1 ${isTemplateDark ? "bg-slate-850" : "bg-slate-100"}`} />
                                <span className="text-[6px] text-slate-500 font-bold">→</span>
                                <div className={`h-8 rounded-sm flex-1 ${isTemplateDark ? "bg-slate-850" : "bg-slate-100"}`} />
                              </div>
                            )}
                            {tpl.id === "T5" && (
                              <div className="flex gap-1 w-full">
                                <div className={`h-10 rounded flex-[2] ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                <div className={`h-10 rounded flex-1 ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                              </div>
                            )}
                            {tpl.id === "T6" && (
                              <div className="w-full flex flex-col gap-1">
                                <div className={`h-5 border-l-2 border-slate-500 rounded-r ${isTemplateDark ? "bg-slate-800/45" : "bg-slate-100"}`} />
                                <div className={`h-4 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                              </div>
                            )}

                            {/* Wireframes for Interaction Templates */}
                            {tpl.id === "IT1" && (
                              <div className="w-full flex flex-col gap-1">
                                <div className={`h-3 rounded w-3/4 ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                <div className="space-y-0.5 w-full">
                                  <div className={`h-2.5 rounded w-full flex items-center px-1 ${isTemplateDark ? "bg-slate-800/65" : "bg-slate-100"}`}>
                                    <div className={`w-1.5 h-1.5 rounded-full border border-slate-600`} />
                                  </div>
                                  <div className={`h-2.5 rounded w-full flex items-center px-1 ${isTemplateDark ? "bg-slate-800/65" : "bg-slate-100"}`}>
                                    <div className={`w-1.5 h-1.5 rounded-full border border-slate-600`} />
                                  </div>
                                </div>
                              </div>
                            )}
                            {tpl.id === "IT2" && (
                              <div className="grid grid-cols-2 gap-1 w-full p-0.5">
                                <div className="space-y-0.5 w-full">
                                  <div className={`h-3 rounded w-full ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                  <div className={`h-3 rounded w-full ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                </div>
                                <div className="space-y-0.5 w-full">
                                  <div className={`h-3 rounded w-full ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                  <div className={`h-3 rounded w-full ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                </div>
                              </div>
                            )}
                            {tpl.id === "IT3" && (
                              <div className="w-full flex flex-col gap-0.5">
                                <div className={`h-3 rounded w-11/12 ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                <div className={`h-3 rounded w-full ${isTemplateDark ? "bg-slate-850" : "bg-slate-100/80"}`} />
                                <div className={`h-3 rounded w-10/12 ${isTemplateDark ? "bg-slate-900" : "bg-slate-100/60"}`} />
                              </div>
                            )}
                            {tpl.id === "IT4" && (
                              <div className="grid grid-cols-2 gap-1 w-full h-full">
                                <div className={`h-10 rounded flex items-center justify-center p-0.5 border border-dashed border-slate-700 ${isTemplateDark ? "bg-slate-850" : "bg-slate-50"}`}>
                                  <span className="text-[5px] text-slate-500 scale-75">T4</span>
                                </div>
                                <div className="flex flex-col gap-0.5 justify-center">
                                  <div className={`h-3 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                  <div className={`h-3 rounded ${isTemplateDark ? "bg-slate-800" : "bg-slate-100"}`} />
                                </div>
                              </div>
                            )}
                          </div>
                          <span className={`text-[11px] font-bold ${isActive
                            ? isDark ? "text-teal-400" : "text-[#0f3057]"
                            : isDark ? "text-slate-400" : "text-slate-600"
                            }`}>{tpl.id} {tpl.name}</span>
                          <span className="text-[9px] text-slate-500 truncate mt-0.5">{tpl.description}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : null}
            </div>

            {/* Main Content Area */}
            <div className={`flex-1 min-w-0 h-full p-6 md:p-8 flex flex-col justify-start relative z-10 overflow-y-auto transition-all duration-500 ${theme === "dark"
              ? "bg-[#141517]"
              : "bg-[#f1f5f9]"
              }`}>
              {genStage !== "templates" ? (
                renderGenerationWorkflow()
              ) : (
                <>
                  {/* Template Viewer Header & Controls */}
                  <div className="flex flex-col gap-4 mb-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h2 className={`text-xl font-bold tracking-wide transition-colors duration-500 ${theme === "dark" ? "text-white" : "text-[#0f3057]"
                          }`}>
                          Template Viewer
                        </h2>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Viewport Sizer Controls (icons only, moved to the right) */}
                        <div className={`flex p-1 rounded-lg border shadow-sm select-none ${theme === "dark" ? "bg-slate-950/40 border-slate-700" : "bg-slate-100 border-slate-200"
                          }`}>
                          {[
                            {
                              id: "mobile", label: "Mobile", icon: (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>
                              )
                            },
                            {
                              id: "tablet", label: "Tablet", icon: (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><rect x="4" y="3" width="16" height="18" rx="2" ry="2"></rect><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                              )
                            },
                            {
                              id: "pc", label: "PC / Desktop", icon: (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                              )
                            }
                          ].map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setViewportSize(item.id as ViewportSize)}
                              title={item.label}
                              className={`flex items-center justify-center p-2 rounded-md transition-all duration-200 ${viewportSize === item.id
                                ? theme === "dark"
                                  ? "bg-teal-500/25 text-[#2dd4bf] border border-[#2dd4bf]/45 scale-105 shadow-md shadow-teal-500/10"
                                  : "bg-[#2a6f80]/20 text-[#0f3057] border border-[#2a6f80]/45 scale-105"
                                : theme === "dark"
                                  ? "text-slate-400 hover:text-white border border-transparent hover:scale-105"
                                  : "text-slate-500 hover:text-[#0f3057] border border-transparent hover:scale-105"
                                }`}
                            >
                              {item.icon}
                            </button>
                          ))}
                        </div>

                        {/* Next: Course Details Button */}
                        <button
                          onClick={proceedToCourseDetails}
                          className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all ml-2"
                        >
                          Next <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Viewport Frame Box Container */}
                  <div
                    ref={containerRef}
                    className={`flex-1 min-w-0 min-h-0 flex items-center justify-center p-4 md:p-8 rounded-2xl border-2 border-dashed overflow-hidden h-full relative transition-colors duration-500 ${theme === "dark"
                      ? "bg-[#0f1115] border-slate-600 shadow-inner"
                      : "bg-[#f1f5f9] border-slate-300 shadow-inner"
                      }`}
                    style={{
                      backgroundImage: theme === "dark"
                        ? "radial-gradient(circle at 1px 1px, #334155 1.5px, transparent 0)"
                        : "radial-gradient(circle at 1px 1px, #cbd5e1 1.5px, transparent 0)",
                      backgroundSize: "24px 24px"
                    }}
                  >
                    {getDeviceFrameWrapper(renderTemplatePreview())}
                  </div>
                </>
              )}

            </div>
          </div>

        </div>
      </main>

      {/* Keyboard-accessible Command Palette Modal (Ctrl+K / Cmd+K) */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-[99999] flex items-start justify-center pt-[15vh] px-4 bg-slate-950/80 backdrop-blur-sm">
          {/* Closer overlay */}
          <div className="absolute inset-0" onClick={() => setIsCommandPaletteOpen(false)} />

          <div className="relative w-full max-w-xl rounded-xl border border-slate-700 bg-[#141517] overflow-hidden shadow-2xl animate-in fade-in duration-200">
            {/* Search Input bar */}
            <div className="flex items-center border-b border-slate-800 px-4 py-3 gap-3">
              <Search className="text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Type a command or search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-0 outline-none focus:ring-0 text-sm text-white placeholder-slate-500"
                autoFocus
              />
              <button
                onClick={() => setIsCommandPaletteOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-850"
              >
                <X size={14} />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto p-2">
              <p className="text-[10px] uppercase font-bold text-slate-500 px-3 py-1 tracking-wider select-none">Quick Actions</p>
              <div className="space-y-0.5 mb-4">
                <button
                  onClick={() => { setTheme(theme === "dark" ? "light" : "dark"); setIsCommandPaletteOpen(false); }}
                  className="w-full flex items-center justify-between text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-850 hover:text-white rounded-lg transition-colors"
                >
                  <span className="flex items-center gap-2.5"><Sun size={14} /> Toggle UI Theme (Light / Dark)</span>
                  <span className="text-[10px] text-slate-500 font-mono">T</span>
                </button>
                <button
                  onClick={() => { window.location.href = "/workspace"; }}
                  className="w-full flex items-center justify-between text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-850 hover:text-white rounded-lg transition-colors"
                >
                  <span className="flex items-center gap-2.5"><ArrowLeft size={14} /> Back to Workspace</span>
                  <span className="text-[10px] text-slate-500 font-mono">W</span>
                </button>
              </div>

              <p className="text-[10px] uppercase font-bold text-slate-500 px-3 py-1 tracking-wider select-none">Course Templates ({filteredTemplates.length})</p>
              {filteredTemplates.length === 0 ? (
                <p className="text-xs text-slate-500 px-3 py-2 select-none">No matching templates found for &quot;{searchQuery}&quot;</p>
              ) : (
                filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => { setPreviewTemplate(tpl); setIsCommandPaletteOpen(false); }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-850 hover:text-white rounded-lg transition-colors"
                  >
                    <span className="flex items-center gap-2.5"><FileText size={14} /> {tpl.title}</span>
                    <span className="text-[10px] text-teal-400 font-semibold">{tpl.difficulty}</span>
                  </button>
                ))
              )}
            </div>

            <div className="border-t border-slate-800 px-4 py-2 flex justify-between bg-slate-950/40 text-[10px] text-slate-500 font-mono select-none">
              <span>Select item to interact</span>
              <span>ESC to dismiss</span>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Curriculum Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setPreviewTemplate(null)} />

          <div className={`relative w-full max-w-lg rounded-2xl border-2 overflow-hidden shadow-2xl p-6 ${theme === "dark"
            ? "bg-[#1e1f22] border-slate-800 text-white"
            : "bg-white border-slate-200 text-slate-800"
            }`}>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20 uppercase tracking-wider">
                  {previewTemplate.category}
                </span>
                <h2 className="text-xl font-bold font-display mt-2">{previewTemplate.title}</h2>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-850 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <p className={`mt-3 text-xs leading-relaxed ${theme === "dark" ? "text-slate-400" : "text-slate-500"
              }`}>{previewTemplate.desc}</p>

            <div className="mt-5">
              <h4 className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${theme === "dark" ? "text-slate-500" : "text-slate-400"
                }`}>Structure & Curriculum</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {previewTemplate.outline.map((item: string, idx: number) => (
                  <div key={idx} className={`flex items-center gap-2.5 text-xs p-2.5 rounded-lg border ${theme === "dark"
                    ? "text-slate-300 bg-slate-950/30 border-slate-800"
                    : "text-slate-700 bg-slate-50 border-slate-200"
                    }`}>
                    <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-mono font-bold ${theme === "dark" ? "bg-slate-800 text-slate-400" : "bg-slate-200 text-slate-600"
                      }`}>
                      0{idx + 1}
                    </span>
                    <span className="font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-800/40 flex justify-between items-center">
              <div className={`text-[10px] font-mono ${theme === "dark" ? "text-slate-400" : "text-slate-500"
                }`}>
                Estimated build: <span className={`font-semibold ${theme === "dark" ? "text-slate-300" : "text-slate-700"}`}>~4 seconds</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${theme === "dark"
                    ? "border-slate-700 hover:bg-slate-800 hover:text-white"
                    : "border-slate-200 hover:bg-slate-50 hover:text-slate-800"
                    }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleGenerateCourse(previewTemplate.title)}
                  className="px-4 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all"
                >
                  <Play size={12} className="fill-current text-slate-950" /> Use Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compilation/Generation steps modal overlay */}
      {generatingCourse && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-[#141517] p-6 text-center text-white shadow-2xl">
            <div className="relative w-14 h-14 mx-auto mb-4 flex items-center justify-center">
              {/* Dynamic spinning ring */}
              <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-teal-500 animate-spin" />
              <Cpu className="text-teal-400 animate-pulse" size={20} />
            </div>

            <h3 className="text-sm font-bold tracking-wide">Compiling Course Blueprint</h3>
            <p className="text-xs text-slate-500 mt-1">Template: {generatingCourse}</p>

            {/* Live Progress Checklist */}
            <div className="mt-5 space-y-2.5 text-left bg-slate-950/30 p-3.5 rounded-lg border border-slate-850/60">
              {[
                "Validating templates schema structure...",
                "Generating dynamic module lessons...",
                "Linking media resource catalogs...",
                "Compiling Next/Turbopack assets...",
                "Registering course credentials..."
              ].map((step, idx) => {
                const isDone = generationStep > idx;
                const isActive = generationStep === idx;
                return (
                  <div key={idx} className="flex items-center gap-2.5 text-[11px] font-mono">
                    {isDone ? (
                      <span className="w-3.5 h-3.5 flex items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 text-[8px] font-bold">✓</span>
                    ) : isActive ? (
                      <span className="w-3.5 h-3.5 flex items-center justify-center rounded-full border border-teal-500 text-teal-400 text-[8px] font-bold animate-pulse">●</span>
                    ) : (
                      <span className="w-3.5 h-3.5 flex items-center justify-center rounded-full border border-slate-850 text-slate-600 text-[8px] font-bold">○</span>
                    )}
                    <span className={isDone ? "text-slate-400 line-through" : isActive ? "text-teal-300 font-semibold" : "text-slate-600"}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 text-[10px] text-slate-600 font-mono animate-pulse">
              Compiling telemetry hooks...
            </div>
          </div>
        </div>
      )}

      {isRejectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setIsRejectionModalOpen(false)} />

          <div className={`relative w-full max-w-lg rounded-2xl border-2 overflow-hidden shadow-2xl p-6 ${theme === "dark"
            ? "bg-[#1e1f22] border-slate-800 text-white"
            : "bg-white border-slate-200 text-slate-800"
            }`}>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-wider">
                  Reject Slide Plan
                </span>
                <h2 className="text-xl font-bold font-display mt-2">Redesign slide blueprint plan</h2>
              </div>
              <button
                onClick={() => setIsRejectionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-850 transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <p className={`mt-3 text-xs leading-relaxed ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
              You are rejecting a plan of <span className="font-bold">{generatedSlides.length} slides</span> across <span className="font-bold">{modulesDraft.length} topics</span>. Provide constructive feedback to the AI orchestrator to redesign the blueprints.
            </p>

            <form onSubmit={handleRejectSubmit} className="mt-5 space-y-4">
              <div>
                <label className={`text-[10px] font-bold uppercase block mb-1.5 ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
                  What should change in the slide plan?
                </label>
                <textarea
                  required
                  rows={6}
                  maxLength={800}
                  placeholder="e.g. Focus more on Stop Work Authority scenarios and reduce standard definitions. Add more compliance check interaction slides..."
                  value={rejectionNotes}
                  onChange={(e) => setRejectionNotes(e.target.value)}
                  className={`w-full p-3 border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none ${theme === "dark"
                    ? "bg-slate-900 border-slate-700 text-white focus:border-brand-teal"
                    : "bg-slate-50 border-slate-200 text-slate-800 focus:border-brand-teal"
                    }`}
                />
                <div className="flex justify-between items-center mt-1 text-[10px] text-slate-550">
                  <span className="text-red-400">{rejectionError}</span>
                  <span className="font-mono">{rejectionNotes.length} / 800 characters</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-750/30 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRejectionModalOpen(false)}
                  className={`px-4 py-2 rounded-lg border text-xs font-semibold transition-all ${theme === "dark"
                    ? "border-slate-700 hover:bg-slate-850 hover:text-white"
                    : "border-slate-200 hover:bg-slate-50 hover:text-slate-800"
                    }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRejection || !rejectionNotes.trim()}
                  className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-red-500/20 disabled:opacity-40 disabled:pointer-events-none transition-all"
                >
                  {isSubmittingRejection ? (
                    <>
                      <Loader2 className="animate-spin" size={12} />
                      Redesigning...
                    </>
                  ) : (
                    <>
                      <RefreshCw size={12} />
                      Reject and re-plan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Viewport Review Mode Modal Overlay */}
      {isFullscreen && (() => {
        const activeSlide = generatedSlides.find(s => s.slideId === selectedSlideId);
        if (!activeSlide) return null;

        const currentModuleSlides = generatedSlides.filter(s => s.moduleId === selectedModuleId);
        const currentIndex = currentModuleSlides.findIndex(s => s.slideId === selectedSlideId);
        const hasPrev = currentIndex > 0;
        const hasNext = currentIndex < currentModuleSlides.length - 1;

        return (
          <div className="fixed inset-0 z-[99999] bg-slate-950/98 backdrop-blur-md flex flex-col justify-between p-6 select-none animate-in fade-in duration-200">
            {/* Top Bar with Counter and Close Control */}
            <div className="w-full flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex flex-col text-left">
                <span className="text-[10px] uppercase font-bold tracking-widest text-teal-400">
                  Fullscreen Slide Review Mode
                </span>
                <span className="text-xs text-slate-450 font-mono mt-0.5">
                  {activeSlide.title || "Untitled Slide"}
                </span>
              </div>

              {/* Slide Counter Outside Viewport */}
              <div className="text-sm font-extrabold text-slate-300 font-mono">
                Slide {currentIndex + 1} of {currentModuleSlides.length}
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center cursor-pointer"
                title="Exit Fullscreen (ESC)"
              >
                <X size={18} />
              </button>
            </div>

            {/* Immersive Center Content area with controls outside viewport */}
            <div className="flex-1 flex items-center justify-between w-full max-w-7xl mx-auto my-4 gap-6">
              {/* Previous Control on far left */}
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => setSelectedSlideId(currentModuleSlides[currentIndex - 1].slideId)}
                className="p-4 rounded-full bg-slate-900/60 border border-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800/80 disabled:opacity-20 disabled:pointer-events-none transition-all flex items-center justify-center cursor-pointer shrink-0 shadow-lg shadow-black/45"
                title="Previous Slide (←)"
              >
                <ChevronLeft size={28} />
              </button>

              {/* Centered scaled device mockup Bezel */}
              <div className="flex-1 h-full flex items-center justify-center overflow-hidden py-4 px-2">
                {getDeviceFrameWrapper(renderSlidePreview(activeSlide))}
              </div>

              {/* Next Control on far right */}
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => setSelectedSlideId(currentModuleSlides[currentIndex + 1].slideId)}
                className="p-4 rounded-full bg-slate-900/60 border border-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800/80 disabled:opacity-20 disabled:pointer-events-none transition-all flex items-center justify-center cursor-pointer shrink-0 shadow-lg shadow-black/45"
                title="Next Slide (→)"
              >
                <ChevronRight size={28} />
              </button>
            </div>

            {/* Bottom bar with Esc hint */}
            <div className="w-full text-center text-[10px] text-slate-500 font-mono select-none border-t border-slate-900 pt-3">
              Press <kbd className="bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 text-slate-450 font-sans text-[9px]">ESC</kbd> to close fullscreen, or use keyboard arrow keys (<kbd className="bg-slate-900 px-1 py-0.5 rounded border border-slate-800 text-slate-450">←</kbd>/<kbd className="bg-slate-900 px-1 py-0.5 rounded border border-slate-800 text-slate-450">→</kbd>) for slide progression.
            </div>
          </div>
        );
      })()}

      {/* Global Print Styling & Hidden Print Container */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: transparent !important;
          }
          /* Hide main app main container and all fixed modals */
          #main-app-container, main, header, .fixed, .absolute, dialog {
            display: none !important;
          }
          #print-area-container {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 1280px !important;
            height: auto !important;
            visibility: visible !important;
            background: transparent !important;
          }
          #print-area-container * {
            visibility: visible !important;
          }
          .print-slide-page {
            width: 1280px !important;
            height: 720px !important;
            page-break-after: always !important;
            break-after: page !important;
            overflow: hidden !important;
            position: relative !important;
          }
        }
      ` }} />
      
      <div id="print-area-container" className="absolute top-[-9999px] left-[-9999px] print:static print:block overflow-visible bg-transparent">
        {generatedSlides.map((slide) => (
          <div
            key={slide.slideId}
            className={`print-slide-page w-[1280px] h-[720px] relative overflow-hidden border text-[var(--TEXT_PRIMARY)] border-[var(--BORDER_PRIMARY)] ${viewportBgClass}`}
            style={{ 
              pageBreakAfter: "always", 
              breakAfter: "page",
              containerType: "size",
              ...cssVariables,
              ...viewportBgStyle
            }}
          >
            {/* Decorative Background Artifact Layer */}
            <BackgroundArtifactLayer
              styleId={selectedBgStyle}
              viewportSize="pc"
              primaryColor={activePaletteConfig.primary}
              secondaryColor={activePaletteConfig.secondary}
              accentColor={activePaletteConfig.primary}
              opacity={0.7}
            />

            <div className="w-full h-full p-0 flex flex-col justify-between overflow-y-auto box-border relative z-10">
              {renderSlidePreview(slide, "pc")}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
