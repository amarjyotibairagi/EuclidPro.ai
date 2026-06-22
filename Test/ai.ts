import { GoogleGenAI } from "@google/genai";
import type { z } from "zod/v3";
import { MODELS, costUsd, thinkingConfigForModel, vertexLocationForModel, type ModelKey, type ModelName } from "./config.js";
import { getGoogleGenAIOptionsForLocation } from "./env.js";
import { toResponseSchema } from "./jsonSchema.js";
import type { StageId } from "./schemas.js";

const clients = new Map<string, GoogleGenAI>();

function getClient(location: string) {
  if (!clients.has(location)) {
    clients.set(location, new GoogleGenAI(getGoogleGenAIOptionsForLocation(location)));
  }
  return clients.get(location)!;
}

export type StructuredCallResult = {
  model: ModelName;
  modelKey: ModelKey;
  stage: StageId | "verify";
  thinkingLevel: string;
  valid: boolean;
  parsed: unknown | null;
  rawText: string;
  zodErrorPaths: string[];
  finishReason: string | null;
  truncated: boolean;
  ttftMs: number;
  totalMs: number;
  promptTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  retries: number;
  costUsd: number;
  request: {
    model: ModelName;
    prompt: string;
    systemInstruction: string;
    responseMimeType: "application/json";
    responseSchema: Record<string, unknown>;
    thinkingLevel: string;
    location: string;
  };
  rawChunks: Array<{
    text?: string;
    finishReason?: string | null;
    usageMetadata?: unknown;
  }>;
  error?: string;
};

function isTransientError(err: unknown): boolean {
  const text = err instanceof Error ? err.message : String(err);
  return /\b(429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|DEADLINE_EXCEEDED|rate limit)\b/i.test(text);
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function jsonErrorPaths(err: z.ZodError): string[] {
  return err.issues.map((issue) => issue.path.join(".") || "$");
}

function usageNumber(usage: any, ...keys: string[]): number {
  for (const key of keys) {
    const value = usage?.[key];
    if (typeof value === "number") return value;
  }
  return 0;
}

export async function generateStructured<TSchema extends z.ZodTypeAny>({
  modelKey,
  stage,
  schema,
  schemaName,
  prompt,
  systemInstruction,
}: {
  modelKey: ModelKey;
  stage: StageId | "verify";
  schema: TSchema;
  schemaName: string;
  prompt: string;
  systemInstruction: string;
}): Promise<StructuredCallResult> {
  const model = MODELS[modelKey];
  const location = vertexLocationForModel(model);
  const thinking = thinkingConfigForModel(modelKey, stage);
  const responseSchema = toResponseSchema(schema, schemaName);
  const request = {
    model,
    prompt,
    systemInstruction,
    responseMimeType: "application/json" as const,
    responseSchema,
    thinkingLevel: thinking.label,
    location,
  };

  let retries = 0;
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= 3; attempt += 1) {
    if (attempt > 0) {
      retries = attempt;
      await wait(500 * 2 ** (attempt - 1));
    }

    const startedAt = performance.now();
    let ttftMs = 0;
    let rawText = "";
    let finishReason: string | null = null;
    let usageMetadata: any = null;
    const rawChunks: StructuredCallResult["rawChunks"] = [];

    try {
      const stream = await getClient(location).models.generateContentStream({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: responseSchema as any,
          thinkingConfig: thinking.sdkConfig as any,
        },
      });

      for await (const chunk of stream) {
        if (ttftMs === 0) {
          ttftMs = performance.now() - startedAt;
        }
        const text = chunk.text || "";
        rawText += text;
        const candidateFinishReason = chunk.candidates?.[0]?.finishReason || null;
        if (candidateFinishReason) finishReason = String(candidateFinishReason);
        if (chunk.usageMetadata) usageMetadata = chunk.usageMetadata;
        rawChunks.push({
          text,
          finishReason: candidateFinishReason ? String(candidateFinishReason) : null,
          usageMetadata: chunk.usageMetadata,
        });
      }

      const totalMs = performance.now() - startedAt;
      const promptTokens = usageNumber(usageMetadata, "promptTokenCount", "total_input_tokens");
      const outputTokens = usageNumber(usageMetadata, "responseTokenCount", "candidatesTokenCount", "total_output_tokens");
      const thoughtTokens = usageNumber(usageMetadata, "thoughtsTokenCount", "total_thought_tokens");
      const truncated = finishReason === "MAX_TOKENS";

      let parsed: unknown = null;
      let valid = false;
      let zodErrorPaths: string[] = [];
      let error: string | undefined;

      try {
        parsed = JSON.parse(rawText);
        const result = schema.safeParse(parsed);
        valid = result.success;
        if (!result.success) {
          zodErrorPaths = jsonErrorPaths(result.error);
          error = result.error.message;
        }
      } catch (err) {
        zodErrorPaths = ["$json.parse"];
        error = err instanceof Error ? err.message : String(err);
      }

      return {
        model,
        modelKey,
        stage,
        thinkingLevel: thinking.label,
        valid,
        parsed,
        rawText,
        zodErrorPaths,
        finishReason,
        truncated,
        ttftMs,
        totalMs,
        promptTokens,
        outputTokens,
        thoughtTokens,
        retries,
        costUsd: costUsd(model, promptTokens, outputTokens, thoughtTokens),
        request,
        rawChunks,
        error,
      };
    } catch (err) {
      lastError = err;
      if (attempt < 3 && isTransientError(err)) {
        continue;
      }
      const totalMs = performance.now() - startedAt;
      return {
        model,
        modelKey,
        stage,
        thinkingLevel: thinking.label,
        valid: false,
        parsed: null,
        rawText,
        zodErrorPaths: ["$request"],
        finishReason,
        truncated: false,
        ttftMs,
        totalMs,
        promptTokens: 0,
        outputTokens: 0,
        thoughtTokens: 0,
        retries,
        costUsd: 0,
        request,
        rawChunks,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}
