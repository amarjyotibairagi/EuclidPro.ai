import { ThinkingLevel } from "@google/genai";
import type { StageId } from "./schemas.js";

export type ModelKey = "2.5" | "3.5";
export type ModelName = "gemini-2.5-flash" | "gemini-3.5-flash";
export type ThinkingLabel = "LOW" | "MEDIUM" | "HIGH";

export const MODELS: Record<ModelKey, ModelName> = {
  "2.5": "gemini-2.5-flash",
  "3.5": "gemini-3.5-flash",
};

export const MODEL_KEYS: ModelKey[] = ["2.5", "3.5"];
export const STAGES: StageId[] = ["1", "2", "3"];

export const COST_RATES_USD_PER_1M: Record<ModelName, { input: number; output: number }> = {
  "gemini-2.5-flash": { input: 0.30, output: 2.50 },
  "gemini-3.5-flash": { input: 1.50, output: 9.00 },
};

export function thinkingForStage(stage: StageId): { label: ThinkingLabel; sdk: ThinkingLevel } {
  if (stage === "1") {
    return { label: "HIGH", sdk: ThinkingLevel.HIGH };
  }
  return { label: "MEDIUM", sdk: ThinkingLevel.MEDIUM };
}

export function vertexLocationForModel(model: ModelName): string {
  if (model === "gemini-2.5-flash") {
    return process.env.GEMINI_2_5_LOCATION || process.env.GOOGLE_CLOUD_LOCATION_2_5 || "global";
  }
  return process.env.GEMINI_3_5_LOCATION || process.env.GOOGLE_CLOUD_LOCATION_3_5 || "us";
}

export function thinkingConfigForModel(modelKey: ModelKey, stage: StageId | "verify") {
  const stageId = stage === "verify" ? "1" : stage;
  const stageThinking = thinkingForStage(stageId);

  if (modelKey === "2.5") {
    return {
      label: "AUTO_BUDGET",
      sdkConfig: {
        thinkingBudget: -1,
      },
    };
  }

  return {
    label: stageThinking.label,
    sdkConfig: {
      thinkingLevel: stageThinking.sdk,
    },
  };
}

export function costUsd(model: ModelName, promptTokens: number, outputTokens: number, thoughtTokens: number) {
  const rate = COST_RATES_USD_PER_1M[model];
  return (promptTokens / 1_000_000) * rate.input + ((outputTokens + thoughtTokens) / 1_000_000) * rate.output;
}
