import { z } from "zod";
import { env } from "../config/env.js";
import { createId } from "../utils/id.js";
import * as moduleBlueprintRepo from "../repositories/moduleBlueprintsRepository.js";
import * as slideBlueprintRepo from "../repositories/slideBlueprintsRepository.js";
import { getVertexAIService, SchemaType, type VertexThinkingLevel } from "./ai/vertexAIService.js";
import type { ModuleBlueprint } from "./moduleOrchestratorService.js";

type SlideBlueprintStatus = slideBlueprintRepo.SlideBlueprintStatus;
type SlideBlueprintRow = slideBlueprintRepo.SlideBlueprintRow;

type SlideType = "learning" | "interaction";
type TemplateId = "T1" | "T2" | "T3" | "T4" | "T5" | "T6" | "IT1" | "IT2" | "IT3" | "IT4";
type Importance = "critical" | "high" | "medium" | "low";
type ScenarioGroup =
  | "Information"
  | "Explanation"
  | "Process"
  | "Visual"
  | "Application"
  | "Behaviour"
  | "Reinforcement"
  | "Interaction"
  | "Assessment";

export interface SlideBlueprintEdit {
  slideId: string;
  title: string;
  learningPoint: string;
  contentIntent: string;
  learningImportance: Importance;
}

export interface SlideBlueprintProgress {
  totalBatches: number;
  completedBatches: number;
  activeBatches: number;
  completedBatchIds: string[];
  activeBatchIds: string[];
  failedBatchIds: string[];
}

export interface SlideBlueprintItem {
  slideId: string;
  moduleId: string;
  topicId: string;
  slideSequence: number;
  slideType: SlideType;
  templateId: TemplateId;
  suggestedTemplateId: TemplateId;
  title: string;
  slideTitle: string;
  learningPoint: string;
  learningImportance: Importance;
  contentIntent: string;
  content: Record<string, never>;
  imageIntent: Array<{
    binding?: string;
    required: boolean;
    keywords: string[];
    description: string;
    style: string;
    orientation: "landscape" | "portrait" | "square" | "wide" | "any";
  }>;
  iconIntent: Array<{
    binding?: string;
    keywords: string[];
    category:
    | "conceptual"
    | "safety"
    | "process"
    | "compliance"
    | "action"
    | "navigation"
    | "status"
    | "industry"
    | "object";
    style: "outline" | "filled" | "duotone" | "line" | "solid";
  }>;
  assessmentCoverage: Array<{
    topic: string;
    importance: Importance;
    coverageReason: string;
  }>;
  mandatoryCoverage: string[];
  context: {
    moduleName: string;
    topicTitle: string;
    industry?: string;
    jurisdiction?: string;
    targetAudience?: string;
    operationalArea?: string;
    complexityLevel?: string;
  };
  scenarioGroup: ScenarioGroup;
  interactionRequired: boolean;
  interactionGoal: string | null;
  processStepHints?: string[];
}

export interface SlideBlueprintDetail {
  slideBlueprintId: string;
  moduleBlueprintId: string;
  status: SlideBlueprintStatus;
  totalSlideCount: number | null;
  slides: SlideBlueprintItem[] | null;
  generationCount: number;
  failureMessage: string | null;
  progress: SlideBlueprintProgress | null;
  createdAt: string;
  updatedAt: string;
}

export class SlideOrchestratorError extends Error {
  code: string;
  statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.name = "SlideOrchestratorError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

const learningTemplates = new Set(["T1", "T2", "T3", "T4", "T5", "T6"]);
const interactionTemplates = new Set(["IT1", "IT2", "IT3", "IT4"]);
const templateIds = ["T1", "T2", "T3", "T4", "T5", "T6", "IT1", "IT2", "IT3", "IT4"] as const;
const importanceValues = ["critical", "high", "medium", "low"] as const;
const scenarioGroups = [
  "Information",
  "Explanation",
  "Process",
  "Visual",
  "Application",
  "Behaviour",
  "Reinforcement",
  "Interaction",
  "Assessment",
] as const;
const slideOrchestratorTopicConcurrency = env.slideOrchestratorConcurrency;
const slideBlueprintGenerationTimeoutMs = 600_000;
const slideBlueprintStaleGraceMs = 30_000;
const t4ProcessMinSteps = 3;
const t4ProcessMaxSteps = 6;
const slideBlueprintProgressByKey = new Map<string, SlideBlueprintProgress>();

function getProgressKey(tenantId: string, slideBlueprintId: string) {
  return `${tenantId}:${slideBlueprintId}`;
}

function cloneProgress(progress: SlideBlueprintProgress): SlideBlueprintProgress {
  return {
    totalBatches: progress.totalBatches,
    completedBatches: progress.completedBatches,
    activeBatches: progress.activeBatches,
    completedBatchIds: [...progress.completedBatchIds],
    activeBatchIds: [...progress.activeBatchIds],
    failedBatchIds: [...progress.failedBatchIds],
  };
}

function initializeProgress(tenantId: string, slideBlueprintId: string, totalBatches: number) {
  const progress: SlideBlueprintProgress = {
    totalBatches,
    completedBatches: 0,
    activeBatches: 0,
    completedBatchIds: [],
    activeBatchIds: [],
    failedBatchIds: [],
  };
  slideBlueprintProgressByKey.set(getProgressKey(tenantId, slideBlueprintId), progress);
  return progress;
}

function updateProgress(
  tenantId: string,
  slideBlueprintId: string,
  updater: (progress: SlideBlueprintProgress) => void
) {
  const key = getProgressKey(tenantId, slideBlueprintId);
  const progress = slideBlueprintProgressByKey.get(key);
  if (!progress) {
    return null;
  }

  updater(progress);
  progress.completedBatches = progress.completedBatchIds.length;
  progress.activeBatches = progress.activeBatchIds.length;
  return cloneProgress(progress);
}

function getProgress(tenantId: string, slideBlueprintId: string) {
  const progress = slideBlueprintProgressByKey.get(getProgressKey(tenantId, slideBlueprintId));
  return progress ? cloneProgress(progress) : null;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timeoutId: NodeJS.Timeout | null = null;
  const timeoutPromise = new Promise<T>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_GENERATION_TIMEOUT",
        `${label} exceeded ${Math.round(timeoutMs / 1000)} seconds.`,
        502
      ));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  });
}

const noHtmlOrMarkdown = (value: string) => !/(<[^>]+>|```|[#*_]{2,})/.test(value);
const plainString = (max: number) => z.string().trim().min(1).max(max).refine(noHtmlOrMarkdown, {
  message: "Use plain text only. Do not include HTML or markdown.",
});

const importanceSchema = z.enum(importanceValues);
const templateIdSchema = z.enum(templateIds);
const slideTypeSchema = z.enum(["learning", "interaction"]);

const imageIntentSchema = z.object({
  binding: z.string().trim().min(1).max(80).optional(),
  required: z.boolean().optional(),
  keywords: z.union([
    z.array(z.string().trim().min(1).max(50)).max(12),
    z.string().trim().min(1).max(200),
  ]).optional(),
  description: z.string().trim().max(280).optional(),
  intent: z.string().trim().max(280).optional(),
  style: z.string().trim().max(80).optional(),
  orientation: z.enum(["landscape", "portrait", "square", "wide", "any"]).optional(),
}).passthrough();
const imageIntentValueSchema = z.union([
  imageIntentSchema,
  z.string().trim().min(1).max(280).transform((intent) => ({ intent })),
]);

const iconIntentSchema = z.object({
  binding: z.string().trim().min(1).max(80).optional(),
  keywords: z.union([
    z.array(z.string().trim().min(1).max(40)).max(8),
    z.string().trim().min(1).max(160),
  ]).optional(),
  category: z.enum([
    "conceptual",
    "safety",
    "process",
    "compliance",
    "action",
    "navigation",
    "status",
    "industry",
    "object",
  ]).optional(),
  style: z.enum(["outline", "filled", "duotone", "line", "solid"]).optional(),
}).passthrough();
const iconIntentValueSchema = z.union([
  iconIntentSchema,
  z.string().trim().min(1).max(160).transform((keyword) => ({ keywords: [keyword] })),
]);

const assessmentCoverageObjectSchema = z.object({
  topic: z.string().trim().min(1).max(100).optional(),
  importance: importanceSchema.optional(),
  coverageReason: z.string().trim().max(240).optional(),
  reason: z.string().trim().max(240).optional(),
}).passthrough();
const assessmentCoverageValueSchema = z.union([
  assessmentCoverageObjectSchema,
  z.string().trim().min(1).max(160).transform((topic) => ({ topic })),
]);

const contextSchema = z.object({
  moduleName: z.string().trim().max(120).optional(),
  topicTitle: z.string().trim().max(100).optional(),
  industry: z.string().trim().max(100).optional(),
  jurisdiction: z.string().trim().max(80).optional(),
  targetAudience: z.string().trim().max(160).optional(),
  operationalArea: z.string().trim().max(160).optional(),
  complexityLevel: z.string().trim().max(40).optional(),
}).passthrough();

const aiSlideBlueprintItemSchema = z.object({
  slideId: z.string().trim().min(1).max(100),
  moduleId: z.string().trim().min(1).max(100),
  topicId: z.string().trim().min(1).max(100),
  slideSequence: z.number().int().min(1),
  slideType: slideTypeSchema,
  templateId: templateIdSchema,
  suggestedTemplateId: templateIdSchema.optional(),
  title: plainString(80),
  slideTitle: plainString(80).optional(),
  learningPoint: plainString(240),
  learningImportance: importanceSchema,
  contentIntent: plainString(320),
  content: z.record(z.never()),
  imageIntent: z.array(imageIntentValueSchema).max(4),
  iconIntent: z.array(iconIntentValueSchema).max(8),
  assessmentCoverage: z.array(assessmentCoverageValueSchema).max(5),
  mandatoryCoverage: z.array(z.string().trim().min(1).max(100)).max(12).optional(),
  context: contextSchema.optional(),
  scenarioGroup: z.string().trim().max(80).optional(),
  interactionRequired: z.boolean().optional(),
  interactionGoal: z.string().trim().min(1).max(240).nullable(),
  processStepHints: z.array(z.string().trim().min(1).max(100)).max(24).optional(),
}).strict().superRefine((slide, ctx) => {
  if (slide.slideType === "learning" && !learningTemplates.has(slide.templateId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["templateId"],
      message: "Learning slides must use templates T1-T6.",
    });
  }

  if (slide.slideType === "interaction" && !interactionTemplates.has(slide.templateId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["templateId"],
      message: "Interaction slides must use templates IT1-IT4.",
    });
  }

  if (slide.suggestedTemplateId && slide.suggestedTemplateId !== slide.templateId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["suggestedTemplateId"],
      message: "suggestedTemplateId must match templateId at Stage 02.",
    });
  }

  if (slide.slideType === "learning" && slide.interactionGoal !== null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["interactionGoal"],
      message: "Learning slides must use null interactionGoal.",
    });
  }

  if (slide.slideType === "interaction" && !slide.interactionGoal) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["interactionGoal"],
      message: "Interaction slides require an interactionGoal.",
    });
  }

  if (Object.keys(slide.content).length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["content"],
      message: "Stage 02 must keep content as an empty object.",
    });
  }

});

const aiSlideBlueprintSchema = z.object({
  slides: z.array(aiSlideBlueprintItemSchema).min(1),
}).strict();

const rawString = z.string().trim().min(1).max(1200);
const rawOptionalString = z.string().trim().max(1200).optional();
const rawImageIntentSchema = z.union([
  z.object({
    binding: rawOptionalString,
    required: z.boolean().optional(),
    keywords: z.union([z.array(rawString).max(20), rawString]).optional(),
    description: rawOptionalString,
    intent: rawOptionalString,
    style: rawOptionalString,
    orientation: z.enum(["landscape", "portrait", "square", "wide", "any"]).optional(),
  }).passthrough(),
  rawString.transform((intent) => ({ intent })),
]);
const rawIconIntentSchema = z.union([
  z.object({
    binding: rawOptionalString,
    keywords: z.union([z.array(rawString).max(20), rawString]).optional(),
    category: z.string().trim().max(120).optional(),
    style: z.string().trim().max(120).optional(),
  }).passthrough(),
  rawString.transform((keyword) => ({ keywords: [keyword] })),
]);
const rawAssessmentCoverageSchema = z.union([
  z.object({
    topic: rawOptionalString,
    importance: z.string().trim().max(80).optional(),
    coverageReason: rawOptionalString,
    reason: rawOptionalString,
  }).passthrough(),
  rawString.transform((topic) => ({ topic })),
]);
const rawSlideBlueprintItemSchema = z.object({
  slideId: rawOptionalString,
  moduleId: rawOptionalString,
  topicId: rawOptionalString,
  slideSequence: z.coerce.number().int().min(1).optional(),
  slideType: slideTypeSchema,
  templateId: templateIdSchema,
  suggestedTemplateId: templateIdSchema.optional(),
  title: rawString,
  slideTitle: rawOptionalString,
  learningPoint: rawString,
  learningImportance: z.string().trim().max(80).optional(),
  contentIntent: rawString,
  content: z.record(z.unknown()).optional(),
  imageIntent: z.array(rawImageIntentSchema).max(8).optional(),
  iconIntent: z.array(rawIconIntentSchema).max(12).optional(),
  assessmentCoverage: z.array(rawAssessmentCoverageSchema).max(8).optional(),
  mandatoryCoverage: z.array(rawString).max(24).optional(),
  context: z.record(z.unknown()).optional(),
  scenarioGroup: rawOptionalString,
  interactionRequired: z.boolean().optional(),
  interactionGoal: z.union([z.string().trim().max(1200), z.null()]).optional(),
  processStepHints: z.array(rawString).max(36).optional(),
}).passthrough();
const rawSlideBlueprintSchema = z.object({
  slides: z.array(rawSlideBlueprintItemSchema).min(1),
}).passthrough();
type RawAISlideBlueprintItem = z.infer<typeof rawSlideBlueprintItemSchema>;

const slideBlueprintAiJsonSchema = {
  type: "object",
  required: ["slides"],
  properties: {
    slides: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: [
          "slideId",
          "slideType",
          "templateId",
          "title",
          "learningPoint",
          "learningImportance",
          "contentIntent",
          "imageIntent",
          "iconIntent",
          "assessmentCoverage",
          "mandatoryCoverage",
          "scenarioGroup",
          "interactionRequired",
          "interactionGoal"
        ],
        properties: {
          slideId: { type: "string", maxLength: 100 },
          moduleId: { type: "string", maxLength: 100 },
          topicId: { type: "string", maxLength: 100 },
          slideSequence: { type: "integer", minimum: 1 },
          slideType: { enum: ["learning", "interaction"] },
          templateId: { enum: templateIds },
          suggestedTemplateId: { enum: templateIds },
          title: { type: "string", maxLength: 80 },
          slideTitle: { type: "string", maxLength: 80 },
          learningPoint: { type: "string", maxLength: 240 },
          learningImportance: { enum: importanceValues },
          contentIntent: { type: "string", maxLength: 320 },
          content: {
            type: "object",
            additionalProperties: false,
            description: "Optional raw field. EuclidPro normalization will always persist this as exactly {} at Stage 02."
          },
          imageIntent: {
            type: "array",
            maxItems: 4,
            items: {
              type: "object",
              required: ["required", "keywords", "description", "style", "orientation"],
              properties: {
                binding: { type: "string", maxLength: 80 },
                required: { type: "boolean" },
                keywords: { type: "array", maxItems: 8, items: { type: "string", maxLength: 60 } },
                description: { type: "string", maxLength: 280 },
                style: { type: "string", maxLength: 80 },
                orientation: { enum: ["landscape", "portrait", "square", "wide", "any"] }
              }
            }
          },
          iconIntent: {
            type: "array",
            maxItems: 8,
            items: {
              type: "object",
              properties: {
                binding: { type: "string", maxLength: 80 },
                keywords: { type: "array", maxItems: 8, items: { type: "string", maxLength: 40 } },
                category: { enum: ["conceptual", "safety", "process", "compliance", "action", "navigation", "status", "industry", "object"] },
                style: { enum: ["outline", "filled", "duotone", "line", "solid"] }
              }
            }
          },
          assessmentCoverage: {
            type: "array",
            maxItems: 5,
            items: {
              type: "object",
              required: ["topic", "importance", "coverageReason"],
              properties: {
                topic: { type: "string", maxLength: 100 },
                importance: { enum: importanceValues },
                coverageReason: { type: "string", maxLength: 240 }
              }
            },
            description: "Must be an array of objects, never strings."
          },
          mandatoryCoverage: { type: "array", items: { type: "string", maxLength: 100 } },
          context: {
            type: "object",
            description: "Optional raw field. EuclidPro normalization owns final module/topic context.",
            properties: {
              moduleName: { type: "string", maxLength: 120 },
              topicTitle: { type: "string", maxLength: 100 },
              industry: { type: "string", maxLength: 100 },
              jurisdiction: { type: "string", maxLength: 80 },
              targetAudience: { type: "string", maxLength: 160 },
              operationalArea: { type: "string", maxLength: 160 },
              complexityLevel: { type: "string", maxLength: 40 }
            }
          },
          scenarioGroup: { enum: scenarioGroups },
          interactionRequired: { type: "boolean" },
          interactionGoal: { type: ["string", "null"] },
          processStepHints: {
            type: "array",
            items: { type: "string", maxLength: 100 },
            maxItems: 24
          }
        }
      }
    }
  }
};



function normalizeKeywords(
  value: string[] | string | undefined,
  fallback: string[],
  maxItems: number,
  maxLength: number
) {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,;]+/)
      : fallback;

  const normalized = raw
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.slice(0, maxLength))
    .slice(0, maxItems);

  return normalized.length > 0 ? normalized : fallback.slice(0, maxItems);
}

function truncatePlainText(value: string, maxLength: number) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return normalized.slice(0, Math.max(0, maxLength - 1)).trimEnd();
}

function safeText(value: unknown, fallback: string, maxLength: number) {
  const raw = typeof value === "string" && value.trim() ? value : fallback;
  return truncatePlainText(raw, maxLength);
}

function stableSlideId(topicId: string, rawId: unknown, title: string, index = 1) {
  const base = typeof rawId === "string" && rawId.trim()
    ? rawId
    : `${topicId}-${title || `slide-${index}`}`;

  const normalized = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

  return normalized || `${topicId}-slide-${index}`.slice(0, 100);
}

function normalizeImportance(value: unknown, fallback: Importance): Importance {
  const normalized = typeof value === "string" ? value.toLowerCase().trim() : "";
  if (importanceValues.includes(normalized as Importance)) {
    return normalized as Importance;
  }
  return fallback;
}

function normalizeMandatoryCoverageRefs(
  slide: RawAISlideBlueprintItem,
  topic: ModuleBlueprint["topics"][number]
) {
  const allowedRefs = new Set(topic.mandatoryCoverageRefs || []);
  const refs = (slide.mandatoryCoverage || [])
    .map((item) => item.trim())
    .filter((item) => allowedRefs.has(item))
    .slice(0, 12);

  if (refs.length > 0) {
    return refs;
  }

  return (topic.mandatoryCoverageRefs || []).slice(0, 12);
}

function normalizeIconCategory(value: unknown): SlideBlueprintItem["iconIntent"][number]["category"] {
  const normalized = typeof value === "string" ? value.toLowerCase().trim() : "";
  const allowed: SlideBlueprintItem["iconIntent"][number]["category"][] = [
    "conceptual",
    "safety",
    "process",
    "compliance",
    "action",
    "navigation",
    "status",
    "industry",
    "object",
  ];
  return allowed.includes(normalized as SlideBlueprintItem["iconIntent"][number]["category"])
    ? normalized as SlideBlueprintItem["iconIntent"][number]["category"]
    : "conceptual";
}

function normalizeIconStyle(value: unknown): SlideBlueprintItem["iconIntent"][number]["style"] {
  const normalized = typeof value === "string" ? value.toLowerCase().trim() : "";
  const allowed: SlideBlueprintItem["iconIntent"][number]["style"][] = [
    "outline",
    "filled",
    "duotone",
    "line",
    "solid",
  ];
  return allowed.includes(normalized as SlideBlueprintItem["iconIntent"][number]["style"])
    ? normalized as SlideBlueprintItem["iconIntent"][number]["style"]
    : "outline";
}

function distributeProcessStepChunks(stepCount: number) {
  const chunkCount = Math.ceil(stepCount / t4ProcessMaxSteps);
  const baseSize = Math.floor(stepCount / chunkCount);
  let remainder = stepCount % chunkCount;
  const chunks: number[] = [];

  for (let index = 0; index < chunkCount; index += 1) {
    const size = baseSize + (remainder > 0 ? 1 : 0);
    remainder -= remainder > 0 ? 1 : 0;
    chunks.push(size);
  }

  return chunks;
}

function splitOversizedProcessSlides(slides: RawAISlideBlueprintItem[]): RawAISlideBlueprintItem[] {
  const expandedSlides: RawAISlideBlueprintItem[] = [];

  for (const slide of slides) {
    if (slide.templateId === "T4") {
      let stepHints = slide.processStepHints || [];
      if (stepHints.length < 3) {
        stepHints = [
          `Initiate: ${truncatePlainText(slide.title, 60)}`,
          `Analyze: ${truncatePlainText(slide.learningPoint, 60)}`,
          `Execute: ${truncatePlainText(slide.contentIntent, 60)}`
        ];
      }
      slide.processStepHints = stepHints;
    }

    const stepHints = slide.processStepHints || [];
    if (slide.templateId !== "T4" || stepHints.length <= t4ProcessMaxSteps) {
      expandedSlides.push(slide);
      continue;
    }

    console.warn("[Slide Orchestrator] Splitting oversized T4 process plan", {
      slideId: slide.slideId,
      stepCount: stepHints.length,
      maxStepCount: t4ProcessMaxSteps,
    });

    const chunkSizes = distributeProcessStepChunks(stepHints.length);
    let stepOffset = 0;
    chunkSizes.forEach((chunkSize, chunkIndex) => {
      const chunk = stepHints.slice(stepOffset, stepOffset + chunkSize);
      const partNumber = chunkIndex + 1;
      const partCount = chunkSizes.length;
      const stepStart = stepOffset + 1;
      const stepEnd = stepOffset + chunk.length;
      stepOffset += chunkSize;

      expandedSlides.push({
        ...slide,
        slideId: `${slide.slideId}-part-${partNumber}`.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").slice(0, 100),
        title: truncatePlainText(`${slide.title} Part ${partNumber}`, 80),
        slideTitle: truncatePlainText(`${slide.slideTitle || slide.title} Part ${partNumber}`, 80),
        learningPoint: truncatePlainText(`${slide.learningPoint} Segment ${partNumber} of ${partCount}.`, 240),
        contentIntent: truncatePlainText(
          `Segment ${partNumber}/${partCount}: plan steps ${stepStart}-${stepEnd} only. ${chunk.join("; ")}`,
          320
        ),
        processStepHints: chunk,
      });
    });
  }

  return expandedSlides;
}

function normalizeImageIntents(
  slide: RawAISlideBlueprintItem,
  moduleBlueprint: ModuleBlueprint,
  topic: ModuleBlueprint["topics"][number] | undefined
): SlideBlueprintItem["imageIntent"] {
  const fallbackKeywords = [
    topic?.title || moduleBlueprint.moduleName,
    moduleBlueprint.context.industry,
    moduleBlueprint.context.operationalArea,
  ].filter(Boolean) as string[];

  const normalized = (slide.imageIntent || []).map((intent) => {
    const imageIntent = intent as {
      binding?: string;
      required?: boolean;
      keywords?: string[] | string;
      description?: string;
      intent?: string;
      style?: string;
      orientation?: "landscape" | "portrait" | "square" | "wide" | "any";
    };
    const binding = imageIntent.binding?.trim();
    const description =
      imageIntent.description ||
      imageIntent.intent ||
      `Visual support for ${slide.title || topic?.title || moduleBlueprint.moduleName}.`;

    return {
      binding,
      required: ["T1", "T5"].includes(slide.templateId) && binding === "PH_MEDIA"
        ? true
        : imageIntent.required ?? false,
      keywords: normalizeKeywords(imageIntent.keywords, fallbackKeywords, 12, 50),
      description: description.slice(0, 280),
      style: (imageIntent.style || "professional training visual").slice(0, 80),
      orientation: imageIntent.orientation || "landscape",
    };
  });

  if (
    ["T1", "T5"].includes(slide.templateId) &&
    !normalized.some((intent) => intent.binding === "PH_MEDIA" && intent.required)
  ) {
    normalized.unshift({
      binding: "PH_MEDIA",
      required: true,
      keywords: normalizeKeywords(undefined, fallbackKeywords, 12, 50),
      description: `A professional training visual for ${slide.title || topic?.title || moduleBlueprint.moduleName}.`,
      style: "professional training visual",
      orientation: "landscape",
    });
  }

  return normalized.slice(0, 4);
}

function normalizeIconIntents(slide: RawAISlideBlueprintItem): SlideBlueprintItem["iconIntent"] {
  return (slide.iconIntent || []).map((intent) => {
    const iconIntent = intent as {
      binding?: string;
      keywords?: string[] | string;
      category?: SlideBlueprintItem["iconIntent"][number]["category"];
      style?: SlideBlueprintItem["iconIntent"][number]["style"];
    };

    return {
      binding: iconIntent.binding,
      keywords: normalizeKeywords(iconIntent.keywords, [slide.title], 8, 40),
      category: normalizeIconCategory(iconIntent.category),
      style: normalizeIconStyle(iconIntent.style),
    };
  }).slice(0, 8);
}

function normalizeAssessmentCoverage(
  slide: RawAISlideBlueprintItem,
  topic: ModuleBlueprint["topics"][number] | undefined,
  learningImportance: Importance
): SlideBlueprintItem["assessmentCoverage"] {
  const normalized = (slide.assessmentCoverage || []).map((coverage) => {
    const item = coverage as {
      topic?: string;
      importance?: string;
      coverageReason?: string;
      reason?: string;
    };

    return {
      topic: (item.topic || topic?.title || slide.title).slice(0, 100),
      importance: normalizeImportance(item.importance, learningImportance),
      coverageReason: (item.coverageReason || item.reason || `Later assessment should verify: ${slide.learningPoint}`).slice(0, 240),
    };
  });

  if (["critical", "high"].includes(learningImportance) && normalized.length === 0) {
    normalized.push({
      topic: (topic?.title || slide.title).slice(0, 100),
      importance: learningImportance,
      coverageReason: `Later assessment should verify: ${slide.learningPoint}`.slice(0, 240),
    });
  }

  return normalized.slice(0, 5);
}

function normalizeScenarioGroup(slide: RawAISlideBlueprintItem): ScenarioGroup {
  const value = slide.scenarioGroup?.toLowerCase();

  if (slide.slideType === "interaction") {
    return "Interaction";
  }

  if (!value) {
    return "Information";
  }

  if (value.includes("process") || value.includes("procedure") || value.includes("workflow")) {
    return "Process";
  }

  if (value.includes("visual") || value.includes("diagram") || value.includes("photo")) {
    return "Visual";
  }

  if (value.includes("application") || value.includes("case") || value.includes("scenario")) {
    return "Application";
  }

  if (value.includes("behaviour") || value.includes("behavior") || value.includes("conduct")) {
    return "Behaviour";
  }

  if (value.includes("reinforcement") || value.includes("summary") || value.includes("reminder")) {
    return "Reinforcement";
  }

  if (value.includes("explanation") || value.includes("comparison") || value.includes("compare")) {
    return "Explanation";
  }

  if (value.includes("assessment")) {
    return "Assessment";
  }

  return "Information";
}

function normalizeSlide(
  slide: RawAISlideBlueprintItem,
  moduleBlueprint: ModuleBlueprint,
  topic: ModuleBlueprint["topics"][number],
  index: number
): SlideBlueprintItem {
  const title = safeText(slide.title, topic.title, 80);
  const learningPoint = safeText(slide.learningPoint, topic.learningOutcome || topic.purpose || title, 240);
  const contentIntent = safeText(slide.contentIntent, topic.purpose || learningPoint, 320);
  const learningImportance = normalizeImportance(slide.learningImportance, topic.priority);
  const interactionGoal = slide.slideType === "interaction"
    ? safeText(slide.interactionGoal, contentIntent || learningPoint, 240)
    : null;

  return {
    slideId: stableSlideId(topic.topicId, slide.slideId, title, index + 1),
    moduleId: topic.topicId,
    topicId: topic.topicId,
    slideSequence: index + 1,
    slideType: slide.slideType,
    templateId: slide.templateId,
    suggestedTemplateId: slide.templateId,
    title,
    slideTitle: safeText(slide.slideTitle, title, 80),
    learningPoint,
    learningImportance,
    contentIntent,
    content: {},
    mandatoryCoverage: normalizeMandatoryCoverageRefs(slide, topic),
    interactionRequired: slide.slideType === "interaction",
    imageIntent: normalizeImageIntents(slide, moduleBlueprint, topic),
    iconIntent: normalizeIconIntents(slide),
    assessmentCoverage: normalizeAssessmentCoverage(slide, topic, learningImportance),
    scenarioGroup: normalizeScenarioGroup(slide),
    interactionGoal,
    processStepHints: slide.processStepHints?.map((item) => safeText(item, "", 100)).filter(Boolean).slice(0, 24),
    context: {
      moduleName: moduleBlueprint.moduleName,
      topicTitle: topic.title,
      industry: moduleBlueprint.context.industry,
      jurisdiction: moduleBlueprint.context.jurisdiction,
      targetAudience: moduleBlueprint.context.targetAudience,
      operationalArea: moduleBlueprint.context.operationalArea,
      complexityLevel: moduleBlueprint.context.complexityLevel,
    },
  };
}

function parseModuleBlueprint(row: Awaited<ReturnType<typeof moduleBlueprintRepo.getModuleBlueprint>>): ModuleBlueprint {
  if (!row) {
    throw new SlideOrchestratorError("MODULE_BLUEPRINT_NOT_FOUND", "Module blueprint was not found.", 404);
  }

  try {
    return JSON.parse(row.blueprintJson) as ModuleBlueprint;
  } catch {
    throw new SlideOrchestratorError(
      "MODULE_BLUEPRINT_INVALID",
      "Stored module blueprint JSON could not be parsed.",
      500
    );
  }
}

function parseSlidesJson(row: SlideBlueprintRow): SlideBlueprintItem[] | null {
  if (!row.slidesJson) {
    return null;
  }

  try {
    return JSON.parse(row.slidesJson) as SlideBlueprintItem[];
  } catch {
    return null;
  }
}

function getOrReconstructProgress(
  tenantId: string,
  row: SlideBlueprintRow,
  moduleBlueprint?: ModuleBlueprint | null
): SlideBlueprintProgress | null {
  const inMemory = getProgress(tenantId, row.id);
  if (inMemory) {
    return inMemory;
  }

  if (!moduleBlueprint) {
    return null;
  }

  let slides: SlideBlueprintItem[] = [];
  try {
    slides = JSON.parse(row.slidesJson || "[]");
  } catch {}

  const coveredTopicIds = new Set(slides.map((s) => s.topicId));
  const allTopicIds = moduleBlueprint.topics.map((t) => t.topicId);
  const completedBatchIds = allTopicIds.filter((id) => coveredTopicIds.has(id));
  const failedBatchIds = row.status !== "GENERATING"
    ? allTopicIds.filter((id) => !coveredTopicIds.has(id))
    : [];

  return {
    totalBatches: allTopicIds.length,
    completedBatches: completedBatchIds.length,
    activeBatches: 0,
    completedBatchIds,
    activeBatchIds: [],
    failedBatchIds,
  };
}

function toDetail(row: SlideBlueprintRow, moduleBlueprint?: ModuleBlueprint | null): SlideBlueprintDetail {
  const slides = parseSlidesJson(row);
  const canExposeSlides = row.status === "PENDING_REVIEW" || row.status === "APPROVED";
  const progress = getOrReconstructProgress(row.tenantId, row, moduleBlueprint);

  return {
    slideBlueprintId: row.id,
    moduleBlueprintId: row.moduleBlueprintId,
    status: row.status as SlideBlueprintStatus,
    totalSlideCount: canExposeSlides ? row.totalSlideCount : null,
    slides: canExposeSlides ? slides : null,
    generationCount: row.generationCount,
    failureMessage: row.failureMessage,
    progress,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function isStaleGeneratingRow(row: SlideBlueprintRow) {
  if (row.status !== "GENERATING") {
    return false;
  }

  const updatedAtTime = Date.parse(row.updatedAt || row.createdAt);
  if (Number.isNaN(updatedAtTime)) {
    return false;
  }

  return Date.now() - updatedAtTime > slideBlueprintGenerationTimeoutMs + slideBlueprintStaleGraceMs;
}

function resolveSlideOrchestratorThinkingLevel(moduleBlueprint: ModuleBlueprint): VertexThinkingLevel {
  const complexity = moduleBlueprint.context.complexityLevel?.toLowerCase();

  if (complexity === "foundation" || complexity === "basic") {
    return "LOW";
  }

  if (complexity === "advanced" || complexity === "expert") {
    return "HIGH";
  }

  return "MEDIUM";
}

function resolveSlideOrchestratorModelForAttempt(attempt: number) {
  if (attempt > 1 && env.stage02FallbackAiModel) {
    return env.stage02FallbackAiModel;
  }

  return env.fabricationAiModel;
}

function buildSystemPrompt() {
  return [
    "You are the EuclidPro Stage 02 Slide Orchestrator.",
    "",
    "TASK: Consume one Module Blueprint topic and return a Slide Blueprint JSON object containing a slides array. Do not generate final slide content.",
    "",
    "SLIDE PLANNING RULES:",
    "1. One slide = one primary learning point.",
    "2. Slide count emerges from topic depth, mandatory coverage, learning flow, complexity, and creator intent. Never target a fixed count.",
    "3. Every topic must produce at least one slide. Prefer complete, deep coverage over brevity.",
    "4. If a topic is thin or briefly described, proactively elaborate and expand — plan enough slides to fully decompose the subject.",
    "5. Every slide must have a robust learningPoint and a prescriptive contentIntent that leaves no educational gaps.",
    "6. Place interaction slides where they improve learning or check understanding. Do not cluster all interactions at the end.",
    "7. Critical and high priority topics require deeper slide planning than medium or low priority.",
    "8. T4 Process slides are capped at 6 steps. Any procedure with 7+ steps must be split across multiple T4 slides.",
    "9. processStepHints on T4 slides: 3–6 short hints only. These are planner metadata — never final content.",
    "10. templateId is the authoritative template choice. If suggestedTemplateId is emitted, it must be identical to templateId.",
    "11. title is the authoritative slide title. If slideTitle is emitted, it must be identical to title.",
    "12. Do not generate final content. If you emit content, it must be exactly {}. EuclidPro normalization will persist content as {}.",
    "13. Learning slides: interactionRequired = false, interactionGoal = null.",
    "14. Interaction slides: interactionRequired = true, interactionGoal must state the learning purpose.",
    "15. EuclidPro normalization owns final topicId, moduleId, slideSequence, content, and context. If you emit topicId/moduleId, they must match the Module Blueprint exactly.",
    "16. slideSequence, if emitted, is 1-based within this topic batch.",
    "17. Use stable lowercase slide IDs with no spaces.",
    "18. Plain text only in all string fields — no markdown, no HTML.",
    "19. mandatoryCoverage: populate with relevant coverageId values from the topic's mandatoryCoverageRefs.",
    "20. assessmentCoverage: identify topics and reasons for later assessment only — no questions, answers, or scoring. Each entry must be an object: { \"topic\": string, \"importance\": \"critical\" | \"high\" | \"medium\" | \"low\", \"coverageReason\": string }. Never return string entries.",
    "21. Critical and high importance slides must include at least one assessmentCoverage entry.",
    "",
    "TEMPLATE REFERENCE:",
    "T1  | learning    | One dominant concept, definition, reminder, or warning. Requires imageIntent binding PH_MEDIA.",
    "T2  | learning    | Grouped facts, rules, principles, or equally weighted list items.",
    "T3  | learning    | Two concepts, behaviors, or rule sets compared side by side.",
    "T4  | learning    | Sequential procedure, workflow, or chronological actions. 3–6 steps per slide; split 7+ steps.",
    "T5  | learning    | Diagram, photo, map, visual recognition, or inspection. Requires imageIntent binding PH_MEDIA.",
    "T6  | learning    | Case study, applied example, lesson learned, or situation analysis.",
    "IT1 | interaction | Future multiple choice, multi-select, or true/false check.",
    "IT2 | interaction | Future term-definition or category-example matching.",
    "IT3 | interaction | Future sequence sorting or priority ordering.",
    "IT4 | interaction | Future situational judgment or decision scenario.",
    "",
    "SCENARIO GROUPS (pick the best fit):",
    "Information | Explanation | Process | Visual | Application | Behaviour | Reinforcement | Interaction | Assessment",
    "",
    "IMAGE INTENT RULES:",
    "- T1 and T5: must include one imageIntent entry — binding \"PH_MEDIA\", required: true.",
    "- T3: may include optional \"PH_LEFT_MEDIA\" and \"PH_RIGHT_MEDIA\" intent entries.",
    "- All other templates: imageIntent may be empty.",
    "- Stage 02 imageIntent is a reference-only visual planning hint for downstream Stage 03. It is not the final runtime media query.",
    "- Do not overfit imageIntent to final slide wording, because final learner-facing content does not exist yet.",
    "- imageIntent is intent only — never an actual image retrieval, filename, URL, or selected asset.",
    "",
    "DO NOT:",
    "- Write final slide body text, narration, answer options, steps, list items, or template payload content.",
    "- Populate the content field (must stay {}).",
    "- Generate quizzes, assessment questions, correct answers, player data, export data, or analytics.",
    "- Use markdown or HTML in any string field.",
    "",
    "OUTPUT: Return strict JSON only. No prose before or after. Match this schema exactly:",
    JSON.stringify(slideBlueprintAiJsonSchema, null, 2),
  ].join("\n");
}

function buildUserPrompt(
  moduleBlueprint: ModuleBlueprint,
  topic: ModuleBlueprint["topics"][number],
  topicIndex: number,
  topicCount: number,
  rejectionNotes?: string | null,
  retryInstruction?: string
) {
  const relevantCoverage = moduleBlueprint.mandatoryCoverage.filter((coverage) =>
    topic.mandatoryCoverageRefs.includes(coverage.coverageId)
  );

  const depthHint =
    topic.priority === "critical"
      ? "CRITICAL priority — plan enough slides for complete, deep coverage. Do not under-generate."
      : topic.priority === "high"
        ? "HIGH priority — plan a thorough sequence that covers the topic clearly and completely."
        : "MEDIUM/LOW priority — plan a concise but complete sequence without skipping the learning outcome.";

  const promptPayload = {
    moduleContext: {
      moduleName: moduleBlueprint.moduleName,
      moduleSummary: moduleBlueprint.moduleSummary,
      context: moduleBlueprint.context,
      organizationRequirements: moduleBlueprint.organizationRequirements,
      moduleBoundary: moduleBlueprint.moduleBoundary,
    },
    topic,
    topicPosition: {
      topicIndex: topicIndex + 1,
      topicCount,
    },
    mandatoryCoverageForThisTopic: relevantCoverage,
  };

  return [
    `Generate a complete Slide Blueprint batch for this single topic only. Topic ${topicIndex + 1} of ${topicCount}.`,
    depthHint,
    rejectionNotes
      ? `AUTHOR FEEDBACK ON PREVIOUS PLAN:\n${rejectionNotes}`
      : "",
    retryInstruction || "",
    JSON.stringify(promptPayload, null, 2),
  ].filter(Boolean).join("\n\n");
}

function validateSlidesAgainstModuleBlueprint(
  slides: SlideBlueprintItem[],
  moduleBlueprint: ModuleBlueprint,
  requiredTopicIds?: Set<string>
) {
  const topicIds = new Set(moduleBlueprint.topics.map((topic) => topic.topicId));
  const expectedTopicIds = requiredTopicIds || topicIds;
  const coverageIds = new Set(moduleBlueprint.mandatoryCoverage.map((coverage) => coverage.coverageId));
  const coveredTopicIds = new Set<string>();
  const sequencesByTopic = new Map<string, Set<number>>();

  for (const slide of slides) {
    if (slide.slideType === "learning" && !learningTemplates.has(slide.templateId)) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `Slide ${slide.slideId} uses incompatible learning template ${slide.templateId}.`,
        502
      );
    }

    if (slide.slideType === "interaction" && !interactionTemplates.has(slide.templateId)) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `Slide ${slide.slideId} uses incompatible interaction template ${slide.templateId}.`,
        502
      );
    }

    if (Object.keys(slide.content).length > 0) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `Slide ${slide.slideId} contains final content. Stage 02 must keep content empty.`,
        502
      );
    }

    if (["T1", "T5"].includes(slide.templateId)) {
      const hasRequiredMediaIntent = slide.imageIntent.some(
        (intent) => intent.binding === "PH_MEDIA" && intent.required
      );
      if (!hasRequiredMediaIntent) {
        throw new SlideOrchestratorError(
          "SLIDE_BLUEPRINT_SCHEMA_FAILED",
          `Slide ${slide.slideId} requires PH_MEDIA image intent for ${slide.templateId}.`,
          502
        );
      }
    }

    if (["critical", "high"].includes(slide.learningImportance) && slide.assessmentCoverage.length === 0) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `Slide ${slide.slideId} requires assessment coverage planning.`,
        502
      );
    }

    if (!topicIds.has(slide.topicId)) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `Slide ${slide.slideId} references unknown topicId ${slide.topicId}.`,
        502
      );
    }

    if (slide.moduleId !== slide.topicId) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `Slide ${slide.slideId} must use moduleId equal to topicId at Stage 02.`,
        502
      );
    }

    for (const coverageRef of slide.mandatoryCoverage) {
      if (!coverageIds.has(coverageRef)) {
        throw new SlideOrchestratorError(
          "SLIDE_BLUEPRINT_SCHEMA_FAILED",
          `Slide ${slide.slideId} references unknown mandatory coverage ${coverageRef}.`,
          502
        );
      }
    }

    const topicSequences = sequencesByTopic.get(slide.topicId) || new Set<number>();
    if (topicSequences.has(slide.slideSequence)) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `Duplicate slideSequence ${slide.slideSequence} for topic ${slide.topicId}.`,
        502
      );
    }
    topicSequences.add(slide.slideSequence);
    sequencesByTopic.set(slide.topicId, topicSequences);
    coveredTopicIds.add(slide.topicId);
  }

  for (const topicId of expectedTopicIds) {
    if (!coveredTopicIds.has(topicId)) {
      throw new SlideOrchestratorError(
        "SLIDE_BLUEPRINT_SCHEMA_FAILED",
        `No slides were generated for topicId ${topicId}.`,
        502
      );
    }
  }
}

async function generateSlidesWithRetries(
  moduleBlueprint: ModuleBlueprint,
  topic: ModuleBlueprint["topics"][number],
  topicIndex: number,
  topicCount: number,
  rejectionNotes?: string | null
) {
  const systemInstruction = buildSystemPrompt();
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const model = resolveSlideOrchestratorModelForAttempt(attempt);
      const prompt = buildUserPrompt(
        moduleBlueprint,
        topic,
        topicIndex,
        topicCount,
        rejectionNotes,
        attempt > 1
          ? "Retry correction: the previous output failed validation. Return only valid JSON, keep content as {}, preserve topic IDs exactly, and obey template compatibility."
          : undefined
      );

      const aiOutput = await withTimeout(
        getVertexAIService().generateJson({
          model,
          temperature: 0.25,
          thinkingLevel: resolveSlideOrchestratorThinkingLevel(moduleBlueprint),
          maxRetries: 0,
          systemInstruction,
          prompt,
          schema: rawSlideBlueprintSchema,
        }),
        env.fabricationAiTimeoutMs,
        `Slide topic ${topic.topicId} attempt ${attempt}`
      );

      const processSafeSlides = splitOversizedProcessSlides(aiOutput.slides);
      const slides = processSafeSlides.map((slide, index) => normalizeSlide(slide, moduleBlueprint, topic, index));
      const contractResult = aiSlideBlueprintSchema.safeParse({ slides });
      if (!contractResult.success) {
        const issues = contractResult.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join(", ");
        throw new SlideOrchestratorError(
          "SLIDE_BLUEPRINT_SCHEMA_FAILED",
          `Normalized Stage 02 slide blueprint failed final validation: ${issues}`,
          502
        );
      }
      validateSlidesAgainstModuleBlueprint(slides, moduleBlueprint, new Set([topic.topicId]));
      return slides;
    } catch (err) {
      lastError = err;
      console.warn("[Slide Orchestrator] Topic generation attempt failed", {
        topicId: topic.topicId,
        attempt,
        model: resolveSlideOrchestratorModelForAttempt(attempt),
        error: err instanceof Error ? err.message : err,
      });
    }
  }

  if (lastError instanceof SlideOrchestratorError) {
    throw lastError;
  }

  throw new SlideOrchestratorError(
    "SLIDE_BLUEPRINT_GENERATION_FAILED",
    lastError instanceof Error
      ? lastError.message
      : `Gemini could not generate a valid Slide Blueprint JSON payload for topic ${topic.topicId}.`,
    502
  );
}

async function runLimitedConcurrency<T, TResult>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<TResult>
) {
  const results = new Array<TResult>(items.length);
  let nextIndex = 0;

  async function runNext() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => runNext())
  );

  return results;
}

async function generateSlideBlueprintForModule(
  tenantId: string,
  slideBlueprintId: string,
  moduleBlueprint: ModuleBlueprint,
  rejectionNotes?: string | null,
  onlyTopicIds?: string[]
) {
  console.log("[Slide Orchestrator] Topic batch generation started", {
    topicCount: moduleBlueprint.topics.length,
    moduleName: moduleBlueprint.moduleName,
    onlyTopicIds,
  });

  const progress = initializeProgress(tenantId, slideBlueprintId, moduleBlueprint.topics.length);
  let preservedSlides: SlideBlueprintItem[] = [];
  const existingRow = await slideBlueprintRepo.getSlideBlueprintById(tenantId, slideBlueprintId);
  if (existingRow && existingRow.slidesJson) {
    try {
      const existingSlides = JSON.parse(existingRow.slidesJson) as SlideBlueprintItem[];
      if (onlyTopicIds) {
        preservedSlides = existingSlides.filter((s) => !onlyTopicIds.includes(s.topicId));
        const preservedTopicIds = Array.from(new Set(preservedSlides.map((s) => s.topicId)));
        progress.completedBatchIds = preservedTopicIds;
        progress.completedBatches = preservedTopicIds.length;
      }
    } catch {}
  }

  const completedSlides: SlideBlueprintItem[] = [...preservedSlides];
  const topicsToGenerate = onlyTopicIds
    ? moduleBlueprint.topics.filter((t) => onlyTopicIds.includes(t.topicId))
    : moduleBlueprint.topics;

  const topicSlideBatches = await runLimitedConcurrency(
    topicsToGenerate,
    slideOrchestratorTopicConcurrency,
    async (topic, index) => {
      updateProgress(tenantId, slideBlueprintId, (progress) => {
        progress.failedBatchIds = progress.failedBatchIds.filter((id) => id !== topic.topicId);
        if (!progress.activeBatchIds.includes(topic.topicId)) {
          progress.activeBatchIds.push(topic.topicId);
        }
      });

      try {
        const slides = await generateSlidesWithRetries(
          moduleBlueprint,
          topic,
          index,
          moduleBlueprint.topics.length,
          rejectionNotes
        );

        completedSlides.push(...slides);
        await slideBlueprintRepo.updateSlideBlueprintPartialSlides(
          tenantId,
          slideBlueprintId,
          JSON.stringify(completedSlides),
          new Date().toISOString()
        );
        updateProgress(tenantId, slideBlueprintId, (progress) => {
          progress.activeBatchIds = progress.activeBatchIds.filter((id) => id !== topic.topicId);
          progress.failedBatchIds = progress.failedBatchIds.filter((id) => id !== topic.topicId);
          if (!progress.completedBatchIds.includes(topic.topicId)) {
            progress.completedBatchIds.push(topic.topicId);
          }
        });
        console.log("[Slide Orchestrator] Topic batch generation succeeded", {
          topicId: topic.topicId,
          slideCount: slides.length,
        });
        return slides;
      } catch (err) {
        updateProgress(tenantId, slideBlueprintId, (progress) => {
          progress.activeBatchIds = progress.activeBatchIds.filter((id) => id !== topic.topicId);
          if (!progress.failedBatchIds.includes(topic.topicId)) {
            progress.failedBatchIds.push(topic.topicId);
          }
        });
        console.error(`[Slide Orchestrator] Topic batch generation failed for topic ${topic.topicId}:`, err);
        return null;
      }
    }
  );

  const newlyGenerated = topicSlideBatches.filter((b): b is SlideBlueprintItem[] => b !== null).flat();
  const slides = [...preservedSlides, ...newlyGenerated];

  if (slides.length === 0) {
    throw new SlideOrchestratorError(
      "SLIDE_BLUEPRINT_SCHEMA_FAILED",
      "All module topic generations failed to produce valid slides.",
      502
    );
  }

  const successfulTopicIds = new Set(slides.map((s) => s.topicId));
  validateSlidesAgainstModuleBlueprint(slides, moduleBlueprint, successfulTopicIds);

  const failedTopicIds = moduleBlueprint.topics
    .map((t) => t.topicId)
    .filter((id) => !slides.some((s) => s.topicId === id));

  return { slides, failedTopicIds };
}

async function runSlideGeneration(tenantId: string, slideBlueprintId: string, onlyTopicIds?: string[]) {
  try {
    const row = await slideBlueprintRepo.getSlideBlueprintById(tenantId, slideBlueprintId);
    if (!row || row.status !== "GENERATING") {
      console.log("[Slide Orchestrator] Generation skipped", {
        tenantId,
        slideBlueprintId,
        status: row?.status || "not-found",
      });
      return;
    }

    console.log("[Slide Orchestrator] Generation started", {
      tenantId,
      slideBlueprintId,
      moduleBlueprintId: row.moduleBlueprintId,
      generationCount: row.generationCount,
      onlyTopicIds,
    });

    const moduleRow = await moduleBlueprintRepo.getModuleBlueprint(tenantId, row.moduleBlueprintId);
    const moduleBlueprint = parseModuleBlueprint(moduleRow);
    const { slides, failedTopicIds } = await withTimeout(
      generateSlideBlueprintForModule(tenantId, slideBlueprintId, moduleBlueprint, row.rejectionNotes, onlyTopicIds),
      slideBlueprintGenerationTimeoutMs,
      "Slide blueprint generation"
    );

    const updatedAt = new Date().toISOString();
    const failureMessage = failedTopicIds.length > 0
      ? `FAILED_TOPICS:${failedTopicIds.join(",")}`
      : null;

    await slideBlueprintRepo.updateSlideBlueprintSlides(
      tenantId,
      slideBlueprintId,
      JSON.stringify(slides),
      slides.length,
      updatedAt,
      failureMessage
    );

    console.log("[Slide Orchestrator] Generation succeeded", {
      tenantId,
      slideBlueprintId,
      totalSlideCount: slides.length,
      failedTopicCount: failedTopicIds.length,
    });
  } catch (err) {
    const failureMessage = err instanceof Error ? err.message : "Slide blueprint generation failed.";
    console.error("[Slide Orchestrator] Generation failed:", {
      tenantId,
      slideBlueprintId,
      error: failureMessage,
    });
    await slideBlueprintRepo.updateSlideBlueprintFailure(
      tenantId,
      slideBlueprintId,
      failureMessage,
      new Date().toISOString()
    );
  }
}

function enqueueInProcessGeneration(tenantId: string, slideBlueprintId: string, onlyTopicIds?: string[]) {
  void runSlideGeneration(tenantId, slideBlueprintId, onlyTopicIds);
}

export async function initiateSlideBlueprint({
  tenantId,
  userId,
  moduleBlueprintId,
  onlyTopicIds,
}: {
  tenantId: string;
  userId: string | null;
  moduleBlueprintId: string;
  onlyTopicIds?: string[];
}) {
  console.log("[Slide Orchestrator] Create request received", {
    tenantId,
    userId,
    moduleBlueprintId,
    onlyTopicIds,
  });
  const moduleRow = await moduleBlueprintRepo.getModuleBlueprint(tenantId, moduleBlueprintId);
  if (!moduleRow) {
    throw new SlideOrchestratorError("MODULE_BLUEPRINT_NOT_FOUND", "Module blueprint was not found.", 404);
  }

  const now = new Date().toISOString();
  const existingRows = await slideBlueprintRepo.listSlideBlueprintsByModuleBlueprint(tenantId, moduleBlueprintId);
  let row: any;

  if (existingRows.length > 0) {
    const existing = existingRows[0];
    const generationCount = existing.generationCount + 1;
    console.log("[Slide Orchestrator] Reusing existing slide blueprint for regeneration", {
      slideBlueprintId: existing.id,
      generationCount,
    });
    const updated = await slideBlueprintRepo.updateSlideBlueprintForRegeneration(
      tenantId,
      existing.id,
      generationCount,
      existing.slidesJson,
      now
    );
    if (!updated) {
      throw new SlideOrchestratorError("SLIDE_BLUEPRINT_UPDATE_FAILED", "Failed to update existing slide blueprint.");
    }
    row = updated;
  } else {
    row = await slideBlueprintRepo.insertSlideBlueprint(tenantId, {
      id: createId("sb"),
      moduleBlueprintId,
      createdByUserId: userId,
      status: "GENERATING",
      slidesJson: null,
      totalSlideCount: null,
      rejectionNotes: null,
      failureMessage: null,
      aiProvider: "vertex-ai",
      aiModel: env.fabricationAiModel,
      generationCount: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  console.log("[Slide Orchestrator] Slide blueprint row resolved", {
    tenantId,
    moduleBlueprintId,
    slideBlueprintId: row.id,
  });

  enqueueInProcessGeneration(tenantId, row.id, onlyTopicIds);

  return {
    slideBlueprintId: row.id,
    moduleBlueprintId: row.moduleBlueprintId,
    status: row.status as SlideBlueprintStatus,
  };
}

export async function getSlideBlueprintDetail({
  tenantId,
  slideBlueprintId,
}: {
  tenantId: string;
  slideBlueprintId: string;
}) {
  let row = await slideBlueprintRepo.getSlideBlueprintById(tenantId, slideBlueprintId);
  if (row && isStaleGeneratingRow(row)) {
    console.warn("[Slide Orchestrator] Marking stale generation as failed", {
      tenantId,
      slideBlueprintId,
      updatedAt: row.updatedAt,
    });
    row = await slideBlueprintRepo.updateSlideBlueprintFailure(
      tenantId,
      slideBlueprintId,
      "Slide blueprint generation exceeded 600 seconds and was marked failed.",
      new Date().toISOString()
    );
  }
  if (!row) {
    return null;
  }
  const moduleRow = await moduleBlueprintRepo.getModuleBlueprint(tenantId, row.moduleBlueprintId);
  const moduleBlueprint = moduleRow ? parseModuleBlueprint(moduleRow) : null;
  return toDetail(row, moduleBlueprint);
}

export async function approveSlideBlueprint({
  tenantId,
  slideBlueprintId,
  edits = [],
}: {
  tenantId: string;
  slideBlueprintId: string;
  edits?: SlideBlueprintEdit[];
}) {
  const row = await slideBlueprintRepo.getSlideBlueprintById(tenantId, slideBlueprintId);
  if (!row) {
    throw new SlideOrchestratorError("SLIDE_BLUEPRINT_NOT_FOUND", "Slide blueprint was not found.", 404);
  }

  if (row.status !== "PENDING_REVIEW") {
    throw new SlideOrchestratorError(
      "INVALID_SLIDE_BLUEPRINT_STATUS",
      "Only PENDING_REVIEW slide blueprints can be approved.",
      409
    );
  }

  const slides = parseSlidesJson(row);
  if (!slides) {
    throw new SlideOrchestratorError("SLIDE_BLUEPRINT_INVALID", "Slide blueprint has no slides to approve.", 409);
  }

  const editedSlides = slides.map((slide) => {
    const edit = edits.find((item) => item.slideId === slide.slideId);
    if (!edit) {
      return slide;
    }

    return {
      ...slide,
      title: edit.title,
      slideTitle: edit.title,
      learningPoint: edit.learningPoint,
      contentIntent: edit.contentIntent,
      learningImportance: edit.learningImportance,
    };
  });

  const updatedAt = new Date().toISOString();
  const updated = await slideBlueprintRepo.approveSlideBlueprint(
    tenantId,
    slideBlueprintId,
    JSON.stringify(editedSlides),
    editedSlides.length,
    updatedAt
  );

  if (!updated) {
    throw new SlideOrchestratorError("SLIDE_BLUEPRINT_NOT_FOUND", "Slide blueprint was not found.", 404);
  }

  await slideBlueprintRepo.insertOutboxEvent({
    id: createId("out"),
    tenantId,
    eventType: "slide.blueprint.approved",
    payloadJson: JSON.stringify({
      eventType: "slide.blueprint.approved",
      tenantId,
      slideBlueprintId,
      moduleBlueprintId: row.moduleBlueprintId,
      totalSlideCount: editedSlides.length,
      approvedAt: updatedAt,
    }),
    status: "Pending",
    occurredAt: updatedAt,
    processedAt: null,
  });

  return {
    slideBlueprintId,
    status: "APPROVED" as const,
  };
}

export async function rejectSlideBlueprint({
  tenantId,
  slideBlueprintId,
  rejectionNotes,
}: {
  tenantId: string;
  slideBlueprintId: string;
  rejectionNotes: string;
}) {
  const row = await slideBlueprintRepo.getSlideBlueprintById(tenantId, slideBlueprintId);
  if (!row) {
    throw new SlideOrchestratorError("SLIDE_BLUEPRINT_NOT_FOUND", "Slide blueprint was not found.", 404);
  }

  if (row.status !== "PENDING_REVIEW") {
    throw new SlideOrchestratorError(
      "INVALID_SLIDE_BLUEPRINT_STATUS",
      "Only PENDING_REVIEW slide blueprints can be rejected for re-generation.",
      409
    );
  }

  if (row.generationCount >= 5) {
    throw new SlideOrchestratorError(
      "MAX_REROLL_LIMIT_REACHED",
      "Maximum re-roll limit reached.",
      422
    );
  }

  const generationCount = row.generationCount + 1;
  const updated = await slideBlueprintRepo.updateSlideBlueprintRejection(
    tenantId,
    slideBlueprintId,
    rejectionNotes,
    generationCount,
    new Date().toISOString()
  );

  if (!updated) {
    throw new SlideOrchestratorError("SLIDE_BLUEPRINT_NOT_FOUND", "Slide blueprint was not found.", 404);
  }

  enqueueInProcessGeneration(tenantId, slideBlueprintId);

  return {
    slideBlueprintId,
    status: "GENERATING" as const,
    generationCount,
  };
}
