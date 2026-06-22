import { ThinkingLevel } from "@google/genai";

export const DEFAULT_JUDGE_MODEL = "gemini-3.1-pro-preview";
export const DEFAULT_JUDGE_LOCATION = "global";
export const JUDGE_TEMPERATURE = 0;
export const JUDGE_THINKING_LEVEL = ThinkingLevel.HIGH;
export const JUDGE_THINKING_LABEL = "HIGH";

export const JUDGE_COST_RATES_USD_PER_1M: Record<string, { input: number; output: number }> = {
  "gemini-3.1-pro-preview": { input: 2.0, output: 12.0 },
};

export function getJudgeModel() {
  return process.env.JUDGE_MODEL || DEFAULT_JUDGE_MODEL;
}

export function getJudgeLocation() {
  return process.env.JUDGE_LOCATION || DEFAULT_JUDGE_LOCATION;
}

export function judgeCostUsd(model: string, promptTokens: number, outputTokens: number, thoughtTokens: number) {
  const rate = JUDGE_COST_RATES_USD_PER_1M[model] || JUDGE_COST_RATES_USD_PER_1M[DEFAULT_JUDGE_MODEL];
  return (promptTokens / 1_000_000) * rate.input + ((outputTokens + thoughtTokens) / 1_000_000) * rate.output;
}

export const confidenceValue = {
  low: 1,
  medium: 2,
  high: 3,
} as const;

export const stageNames: Record<1 | 2 | 3, string> = {
  1: "CourseModules",
  2: "SlideBlueprint",
  3: "SlideContent",
};
