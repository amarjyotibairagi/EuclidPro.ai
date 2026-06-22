import { z } from "zod";
import { env } from "../config/env.js";
import { createId } from "../utils/id.js";
import * as blueprintRepo from "../repositories/moduleBlueprintsRepository.js";
import { getVertexAIService, SchemaType, type VertexThinkingLevel } from "./ai/vertexAIService.js";

export interface CourseInputV2 {
  title: string;
  targetCompetencyIds?: string[];
  jurisdiction?: string;
  industry?: string;
  targetAudience?: string;
  operationalArea?: string;
  complexityLevel?: "Foundation" | "Intermediate" | "Advanced" | "Expert";
  trainingObjective?: string;
  orgRequirements?: string;
  creatorInstructions?: string;
  referenceMaterial?: string;
  estimatedDurationMinutes?: number;
}

export interface GenerateModuleBlueprintParams {
  tenantId: string;
  userId: string | null;
  input: CourseInputV2;
}

export class ModuleBlueprintGenerationError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "ModuleBlueprintGenerationError";
    this.code = code;
  }
}

const prioritySchema = z.enum(["critical", "high", "medium", "low"]);

const topicSchema = z.object({
  topicId: z.string().min(1).max(100),
  title: z.string().min(1).max(100),
  purpose: z.string().min(1).max(1000),
  learningOutcome: z.string().min(1).max(1000),
  estimatedMinutes: z.number().int().min(3).max(20),
  priority: prioritySchema,
  mandatoryCoverageRefs: z.array(z.string().min(1).max(100)),
}).strict();

const mandatoryCoverageSchema = z.object({
  coverageId: z.string().min(1).max(100),
  title: z.string().min(1).max(120),
  coverageType: z.enum(["competency", "regulation", "organization", "context", "reference"]),
  description: z.string().min(1).max(1000),
  reason: z.string().min(1).max(1000),
  sourceReference: z.string().min(1).max(160),
  priority: prioritySchema,
}).strict();

const competencyContextItemSchema = z.preprocess((value) => {
  if (typeof value === "string") {
    return {
      id: value,
      name: value,
      description: null,
    };
  }
  if (!value || typeof value !== "object") {
    return value;
  }

  const record = value as Record<string, unknown>;
  return {
    id: String(record.id || record.competencyId || record.coverageId || "inferred-competency-context"),
    name: String(record.name || record.title || record.label || record.id || record.competencyId || record.coverageId || "Inferred competency context"),
    description: record.description ? String(record.description) : null,
    category: record.category ? String(record.category) : undefined,
    level: record.level ? String(record.level) : undefined,
  };
}, z.object({
  id: z.string().min(1).max(100),
  name: z.string().min(1).max(160),
  description: z.string().max(1000).nullable().optional(),
  category: z.string().max(120).optional(),
  level: z.string().max(80).optional(),
}).strict());

const moduleBlueprintSchema = z.object({
  moduleName: z.string().min(5).max(120),
  moduleSummary: z.string().min(1).max(1000),
  topics: z.array(topicSchema).min(1),
  moduleBoundary: z.object({
    inScope: z.array(z.string().min(1).max(180)).min(1).max(12),
    outOfScope: z.array(z.string().min(1).max(180)).max(12),
    assumptions: z.array(z.string().min(1).max(180)).max(12),
  }).strict(),
  mandatoryCoverage: z.array(mandatoryCoverageSchema).min(1),
  context: z.object({
    industry: z.string().min(1).max(100),
    jurisdiction: z.string().min(1).max(80),
    targetAudience: z.string().max(160).optional(),
    operationalArea: z.string().max(160).optional(),
    complexityLevel: z.enum(["Foundation", "Intermediate", "Advanced", "Expert"]).optional(),
    trainingObjective: z.string().max(1000).optional(),
    estimatedDurationMinutes: z.number().int().min(10).max(180),
    competencyContext: z.array(competencyContextItemSchema).max(10).optional(),
    referenceSummary: z.string().max(1000).optional(),
  }).strict(),
  organizationRequirements: z.object({
    rawRequirements: z.string().max(800).optional(),
    appliedRequirements: z.array(z.string().min(1).max(1000)).max(12),
    constraints: z.array(z.string().min(1).max(1000)).max(12),
    terminologyGuidance: z.array(z.string().min(1).max(160)).max(12),
  }).strict(),
}).strict();

export type ModuleBlueprint = z.infer<typeof moduleBlueprintSchema>;

const moduleBlueprintJsonSchema = {
  type: "object",
  required: [
    "moduleName",
    "moduleSummary",
    "topics",
    "moduleBoundary",
    "mandatoryCoverage",
    "context",
    "organizationRequirements"
  ],
  properties: {
    moduleName: { type: "string", maxLength: 120 },
    moduleSummary: { type: "string", maxLength: 500 },
    topics: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: [
          "topicId",
          "title",
          "purpose",
          "learningOutcome",
          "estimatedMinutes",
          "priority",
          "mandatoryCoverageRefs"
        ],
        properties: {
          topicId: { type: "string" },
          title: { type: "string", maxLength: 100 },
          purpose: { type: "string", maxLength: 500 },
          learningOutcome: { type: "string", maxLength: 500 },
          estimatedMinutes: { type: "integer", minimum: 3, maximum: 20 },
          priority: { enum: ["critical", "high", "medium", "low"] },
          mandatoryCoverageRefs: { type: "array", items: { type: "string", maxLength: 100 } }
        }
      }
    },
    moduleBoundary: {
      type: "object",
      required: ["inScope", "outOfScope", "assumptions"],
      properties: {
        inScope: { type: "array", items: { type: "string", maxLength: 180 } },
        outOfScope: { type: "array", items: { type: "string", maxLength: 180 } },
        assumptions: { type: "array", items: { type: "string", maxLength: 180 } }
      }
    },
    mandatoryCoverage: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: [
          "coverageId",
          "title",
          "coverageType",
          "description",
          "reason",
          "sourceReference",
          "priority"
        ],
        properties: {
          coverageId: { type: "string" },
          title: { type: "string", maxLength: 120 },
          coverageType: { enum: ["competency", "regulation", "organization", "context", "reference"] },
          description: { type: "string", maxLength: 500 },
          reason: { type: "string", maxLength: 500 },
          sourceReference: { type: "string", maxLength: 160 },
          priority: { enum: ["critical", "high", "medium", "low"] }
        }
      }
    },
    context: {
      type: "object",
      required: ["industry", "jurisdiction", "estimatedDurationMinutes"],
      properties: {
        industry: { type: "string", maxLength: 100 },
        jurisdiction: { type: "string", maxLength: 80 },
        targetAudience: { type: "string", maxLength: 160 },
        operationalArea: { type: "string", maxLength: 160 },
        complexityLevel: { enum: ["Foundation", "Intermediate", "Advanced", "Expert"] },
        trainingObjective: { type: "string", maxLength: 500 },
        estimatedDurationMinutes: { type: "integer", minimum: 10, maximum: 180 },
        competencyContext: {
          type: "array",
          items: {
            type: "object",
            required: ["id", "name"],
            properties: {
              id: { type: "string", maxLength: 100 },
              name: { type: "string", maxLength: 160 },
              description: { type: "string", maxLength: 500 },
              category: { type: "string", maxLength: 120 },
              level: { type: "string", maxLength: 80 }
            }
          }
        },
        referenceSummary: { type: "string", maxLength: 500 }
      }
    },
    organizationRequirements: {
      type: "object",
      required: ["appliedRequirements", "constraints", "terminologyGuidance"],
      properties: {
        rawRequirements: { type: "string", maxLength: 800 },
        appliedRequirements: { type: "array", items: { type: "string", maxLength: 500 } },
        constraints: { type: "array", items: { type: "string", maxLength: 500 } },
        terminologyGuidance: { type: "array", items: { type: "string", maxLength: 160 } }
      }
    }
  }
};


function buildSystemPrompt() {
  return [
    "You are the EuclidPro Stage 01 Module Orchestrator.",
    "",
    "TASK: Return a single valid Module Blueprint JSON object. No prose, no markdown, no wrapper — raw JSON only.",
    "",
    "INPUT PRIORITY (apply in this order, highest first):",
    "1. Training module / course name",
    "2. Creator instructions",
    "3. Reference material",
    "4. Complexity level",
    "5. Target audience",
    "6. Operational area / work area",
    "7. Industry / sector",
    "8. Jurisdiction / applicable location",
    "",
    "PLANNING RULES:",
    "1. Module count emerges from subject analysis. Never target a fixed count.",
    "2. Prefer complete and logical coverage over brevity. Do not under-generate.",
    "3. Every topic must have a distinct purpose, learning outcome, and priority. Avoid overlap.",
    "4. Define explicit in-scope, out-of-scope, and assumption boundaries.",
    "5. Identify all mandatory coverage from creator instructions, reference material, org requirements, and explicitly provided operational context.",
    "6. Treat desired duration as guidance only. Never omit mandatory coverage to fit duration.",
    "7. Preserve creator instructions as constraints, tone guidance, exclusions, and required emphasis.",
    "8. Missing industry or jurisdiction stays as missing context — use \"Not specified\". Do not invent domain or location assumptions.",
    "9. Topic IDs and coverage IDs: stable lowercase, no spaces.",
    "10. Every topic must list relevant coverageIds in mandatoryCoverageRefs.",
    "11. Estimated topic minutes must sum approximately to the requested duration when provided.",
    "12. Target competency IDs are legacy metadata only — do not make them central to planning.",
    "",
    "COMPLEXITY GUIDANCE:",
    "- Foundation: Simple learner-friendly structure, fundamentals only, no over-segmentation.",
    "- Intermediate: Balanced decomposition, split distinct learning areas where helpful.",
    "- Advanced / Expert: Deep subject analysis, as many modules/topics as needed for complete coverage, no count restriction.",
    "",
    "DO NOT:",
    "- Generate slides, assessments, quizzes, answers, image prompts, template IDs, interaction IDs, player logic, export data, or analytics.",
    "- Write markdown or HTML inside any JSON string field.",
    "- Write slide copy inside topic fields.",
    "- Inject domain or location assumptions when industry or jurisdiction are absent.",
    "- Target a predetermined module count.",
    "",
    "OUTPUT: Return strict JSON only. No prose before or after. Match this schema exactly:",
    JSON.stringify(moduleBlueprintJsonSchema, null, 2),
  ].join("\n");
}

function buildUserPrompt(_tenantId: string, input: CourseInputV2) {
  const industry = input.industry?.trim() || null;
  const jurisdiction = input.jurisdiction?.trim() || null;
  const complexityLevel = input.complexityLevel || "Foundation";

  const promptInput = {
    userInputV2: {
      trainingModuleOrCourseName: input.title,
      creatorInstructions: input.creatorInstructions ?? null,
      referenceDocumentsOrMaterial: input.referenceMaterial ?? null,
      trainingComplexityLevel: complexityLevel,
      targetAudience: input.targetAudience ?? null,
      operationalAreaWorkArea: input.operationalArea ?? null,
      industrySector: industry,
      jurisdictionApplicableLocation: jurisdiction,
      optionalTrainingObjective: input.trainingObjective ?? null,
      optionalDesiredDurationOverrideMinutes: input.estimatedDurationMinutes ?? null,
      organizationRequirements: input.orgRequirements ?? null,
      legacyTargetCompetencyIds: input.targetCompetencyIds ?? [],
    },
  };

  return [
    "Generate the Stage 01 Module Blueprint from this input payload.",
    "Analyze training scope and depth first. Then determine the necessary module and topic decomposition.",
    "Module count must emerge from the subject analysis — never target a fixed number.",
    JSON.stringify(promptInput, null, 2),
  ].join("\n\n");
}

function resolveModuleOrchestratorThinkingLevel(input: CourseInputV2): VertexThinkingLevel {
  const complexity = input.complexityLevel?.toLowerCase();

  if (complexity === "foundation" || complexity === "basic") {
    return "LOW";
  }

  if (complexity === "advanced" || complexity === "expert") {
    return "HIGH";
  }

  return "MEDIUM";
}

function buildModelCascade(primaryModel: string, fallbackModel?: string) {
  return [primaryModel, fallbackModel].filter(
    (model, index, models): model is string => Boolean(model) && models.indexOf(model) === index
  );
}

export async function generateModuleBlueprint({
  tenantId,
  userId,
  input,
}: GenerateModuleBlueprintParams) {
  const systemInstruction = buildSystemPrompt();
  const prompt = await buildUserPrompt(tenantId, input);
  const modelCascade = buildModelCascade(env.stage01AiModel, env.stage01FallbackAiModel);

  let blueprint: ModuleBlueprint | null = null;
  let generationModel = modelCascade[0];
  let lastError: any;

  for (const model of modelCascade) {
    try {
      blueprint = await getVertexAIService().generateJson({
        model,
        temperature: env.fabricationAiTemperature,
        thinkingLevel: resolveModuleOrchestratorThinkingLevel(input),
        systemInstruction,
        prompt,
        schema: moduleBlueprintSchema,
      });
      generationModel = model;
      break;
    } catch (err: any) {
      lastError = err;
      console.warn("[Module Orchestrator] Model generation attempt failed", {
        model,
        fallbackAvailable: model !== modelCascade[modelCascade.length - 1],
        error: err instanceof Error ? err.message : err,
      });
    }
  }

  if (!blueprint) {
    throw new ModuleBlueprintGenerationError(
      lastError?.code || "AI_BLUEPRINT_GENERATION_FAILED",
      lastError?.message || "Gemini could not generate a valid Module Blueprint JSON payload."
    );
  }

  const blueprintId = createId("bp");
  const createdAt = new Date().toISOString();
  const row = await blueprintRepo.createModuleBlueprint(tenantId, {
    id: blueprintId,
    createdByUserId: userId,
    title: input.title,
    inputJson: JSON.stringify(input),
    blueprintJson: JSON.stringify(blueprint),
    aiProvider: "vertex-ai",
    aiModel: generationModel,
    status: "CURRICULUM_REVIEW",
    createdAt,
  });

  return {
    blueprintId: row.id,
    status: row.status,
    createdAt: row.createdAt,
    blueprint,
  };
}

export async function getModuleBlueprint(tenantId: string, blueprintId: string) {
  const row = await blueprintRepo.getModuleBlueprint(tenantId, blueprintId);
  if (!row) {
    return null;
  }
  return {
    blueprintId: row.id,
    status: row.status,
    createdAt: row.createdAt,
    blueprint: JSON.parse(row.blueprintJson) as ModuleBlueprint,
  };
}
