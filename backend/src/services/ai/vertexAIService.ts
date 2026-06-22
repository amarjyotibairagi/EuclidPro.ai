import { VertexAI, SchemaType } from "@google-cloud/vertexai";
import { z } from "zod";
import { env } from "../../config/env.js";

export { SchemaType };
export type { Schema as VertexSchema } from "@google-cloud/vertexai";

export type VertexThinkingLevel = "MINIMAL" | "LOW" | "MEDIUM" | "HIGH";

export interface VertexGenerationOptions {
  model?: string;
  temperature?: number;
  topP?: number;
  thinkingLevel?: VertexThinkingLevel;
  maxRetries?: number;
  responseMimeType?: string;
  responseSchema?: object;
}

export interface VertexTextGenerationInput extends VertexGenerationOptions {
  prompt: string;
  systemInstruction?: string;
}

export interface VertexJsonGenerationInput<TSchema extends z.ZodTypeAny = z.ZodTypeAny>
  extends VertexGenerationOptions {
  prompt: string;
  systemInstruction?: string;
  schema?: TSchema;
}

export class VertexAIServiceError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "VertexAIServiceError";
    this.code = code;
  }
}

function resolveProject() {
  if (!env.googleCloudProject) {
    throw new VertexAIServiceError(
      "VERTEX_PROJECT_MISSING",
      "GOOGLE_CLOUD_PROJECT is required to use Vertex AI."
    );
  }
  return env.googleCloudProject;
}

function resolveLocation() {
  if (!env.googleCloudLocation) {
    throw new VertexAIServiceError(
      "VERTEX_LOCATION_MISSING",
      "GOOGLE_CLOUD_LOCATION is required to use Vertex AI."
    );
  }
  return env.googleCloudLocation;
}

function extractText(response: any) {
  const parts = response?.candidates?.[0]?.content?.parts || [];
  return parts.map((part: { text?: string }) => part.text || "").join("").trim();
}

function parseJsonObject(rawText: string) {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const objectStart = cleaned.indexOf("{");
    const objectEnd = cleaned.lastIndexOf("}");
    const arrayStart = cleaned.indexOf("[");
    const arrayEnd = cleaned.lastIndexOf("]");

    const objectCandidate = objectStart >= 0 && objectEnd > objectStart
      ? cleaned.slice(objectStart, objectEnd + 1)
      : null;
    const arrayCandidate = arrayStart >= 0 && arrayEnd > arrayStart
      ? cleaned.slice(arrayStart, arrayEnd + 1)
      : null;
    const candidate = objectCandidate || arrayCandidate;

    if (candidate) {
      return JSON.parse(candidate);
    }

    throw err;
  }
}

function buildGenerationConfig(input: VertexGenerationOptions) {
  const thinkingLevel = input.thinkingLevel ?? env.vertexAiThinkingLevel;
  const targetModel = input.model || env.vertexAiModel;
  
  // Gemini 3 models use thinking levels; keep this env-driven for speed/quality tuning.
  // Only apply thinkingConfig to models supporting it (e.g. Gemini 3.5 models).
  const supportsThinking = targetModel.includes("3.5") || targetModel.startsWith("gemini-3.5");

  return {
    temperature: input.temperature ?? env.vertexAiTemperature,
    topP: input.topP ?? env.vertexAiTopP,
    responseMimeType: input.responseMimeType,
    ...(input.responseSchema ? { responseSchema: input.responseSchema } : {}),
    ...(thinkingLevel && supportsThinking
      ? { thinkingConfig: { thinkingLevel } }
      : {}),
  };
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export class VertexAIService {
  private static instance: VertexAIService | null = null;
  private readonly vertex: VertexAI;

  private constructor() {
    this.vertex = new VertexAI({
      project: resolveProject(),
      location: resolveLocation(),
      apiEndpoint: env.vertexAiApiEndpoint,
    });
  }

  static getInstance() {
    if (!VertexAIService.instance) {
      VertexAIService.instance = new VertexAIService();
    }
    return VertexAIService.instance;
  }

  async generateText(input: VertexTextGenerationInput): Promise<string> {
    const maxRetries = input.maxRetries ?? env.vertexAiMaxRetries;
    let lastError: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        const model = this.vertex.getGenerativeModel({
          model: input.model || env.vertexAiModel,
          systemInstruction: input.systemInstruction,
          generationConfig: buildGenerationConfig(input) as any,
        });

        const result = await model.generateContent(input.prompt);
        const text = extractText(result.response);

        if (!text) {
          throw new VertexAIServiceError("VERTEX_EMPTY_RESPONSE", "Vertex AI returned an empty response.");
        }

        return text;
      } catch (err) {
        lastError = err;
        if (attempt < maxRetries) {
          await sleep(250 * (attempt + 1));
        }
      }
    }

    if (lastError instanceof VertexAIServiceError) {
      throw lastError;
    }

    throw new VertexAIServiceError(
      "VERTEX_GENERATION_FAILED",
      lastError instanceof Error ? lastError.message : "Vertex AI generation failed."
    );
  }

  async generateJson<TSchema extends z.ZodTypeAny = z.ZodTypeAny>(
    input: VertexJsonGenerationInput<TSchema>
  ): Promise<z.infer<TSchema>> {
    const systemInstruction = [
      input.systemInstruction,
      "Return strict JSON only. Do not include markdown, code fences, comments, or explanatory text.",
    ].filter(Boolean).join("\n\n");

    const text = await this.generateText({
      ...input,
      systemInstruction,
      temperature: input.temperature ?? 0.2,
      responseMimeType: "application/json",
    });

    let parsed: unknown;
    try {
      parsed = parseJsonObject(text);
    } catch {
      const preview = text.slice(0, 240).replace(/\s+/g, " ").trim();
      throw new VertexAIServiceError(
        "VERTEX_JSON_PARSE_FAILED",
        preview ? `Vertex AI returned invalid JSON. Response preview: ${preview}` : "Vertex AI returned invalid JSON."
      );
    }

    if (!input.schema) {
      return parsed as z.infer<TSchema>;
    }

    const validated = input.schema.safeParse(parsed);
    if (!validated.success) {
      const issues = validated.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(", ");
      throw new VertexAIServiceError("VERTEX_JSON_SCHEMA_FAILED", `Vertex AI JSON failed validation: ${issues}`);
    }

    return validated.data;
  }
}

export function getVertexAIService() {
  return VertexAIService.getInstance();
}
