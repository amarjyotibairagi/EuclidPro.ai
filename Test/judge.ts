import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import dotenv from "dotenv";
import pLimit from "p-limit";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod/v3";
import { getGoogleGenAIOptionsForLocation } from "./env.js";
import { toResponseSchema } from "./jsonSchema.js";
import {
  confidenceValue,
  getJudgeLocation,
  getJudgeModel,
  judgeCostUsd,
  JUDGE_TEMPERATURE,
  JUDGE_THINKING_LABEL,
  JUDGE_THINKING_LEVEL,
  stageNames,
} from "./judgeConfig.js";

dotenv.config();

const resultsRoot = path.resolve("results");
const judgeRoot = path.join(resultsRoot, "judge");
const promptPath = path.join(judgeRoot, "JUDGE_PROMPT.md");
const datasetPath = path.join(judgeRoot, "dataset.jsonl");
const verdictRoot = path.join(judgeRoot, "verdicts");

const scoreSchema = z.object({
  schemaAdherence: z.number().int().min(1).max(5),
  fieldCorrectness: z.number().int().min(1).max(5),
  contentQuality: z.number().int().min(1).max(5),
  pedagogicalSoundness: z.number().int().min(1).max(5),
}).strict();

const flagSchema = z.enum([
  "invalid",
  "truncated",
  "hallucination",
  "filler",
  "enum_misuse",
  "id_mismatch",
  "off_audience",
  "weak_image_intent",
  "empty_required",
]);

const VerdictSchema = z.object({
  caseId: z.string().trim().min(1),
  stage: z.enum(["1", "2", "3"]),
  scores: z.object({
    A: scoreSchema,
    B: scoreSchema,
  }).strict(),
  rationale: z.object({
    A: z.string().trim().min(1).max(1500),
    B: z.string().trim().min(1).max(1500),
  }).strict(),
  comparison: z.string().trim().min(1).max(1200),
  winner: z.enum(["A", "B", "tie"]),
  confidence: z.enum(["low", "medium", "high"]),
  flags: z.object({
    A: z.array(flagSchema).max(8),
    B: z.array(flagSchema).max(8),
  }).strict(),
}).strict();

type Verdict = z.infer<typeof VerdictSchema>;
type StageNumber = 1 | 2 | 3;
type Candidate = {
  output: unknown;
  valid: boolean;
  truncated: boolean;
  zodErrorPaths: string[];
};
type NormalizedItem = {
  caseId: string;
  stage: StageNumber;
  stageName: string;
  input: unknown;
  A: Candidate;
  B: Candidate;
  modelMap: { A: string; B: string };
  swapId?: string;
};
type StoredVerdict = {
  caseId: string;
  stage: StageNumber;
  stageName: string;
  swapId?: string;
  judgeModel: string;
  modelMap: { A: string; B: string };
  winnerLabel: "A" | "B" | "tie";
  trueModelWinner: string | "tie";
  verdict: Verdict;
  metrics: {
    finishReason: string | null;
    truncated: boolean;
    promptTokens: number;
    outputTokens: number;
    thoughtTokens: number;
    ttftMs: number;
    totalMs: number;
    retries: number;
    costUsd: number;
    thinkingLevel: string;
  };
};
type FailedVerdict = {
  caseId: string;
  stage: StageNumber;
  stageName: string;
  swapId?: string;
  judgeModel: string;
  modelMap: { A: string; B: string };
  status: "FAILED";
  error: string;
  metrics: Partial<StoredVerdict["metrics"]>;
};
type AnyStoredVerdict = StoredVerdict | FailedVerdict;

function parseArgs() {
  const argv = process.argv.slice(2);
  const get = (flag: string) => {
    const index = argv.indexOf(flag);
    return index >= 0 ? argv[index + 1] : undefined;
  };
  const limitRaw = get("--limit");
  const stage = (get("--stage") || "all") as "1" | "2" | "3" | "all";
  const concurrency = Number(get("--concurrency") || 4);

  if (!["1", "2", "3", "all"].includes(stage)) {
    throw new Error("--stage must be 1, 2, 3, or all.");
  }
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new Error("--concurrency must be a positive integer.");
  }

  return {
    limit: limitRaw ? Number(limitRaw) : undefined,
    stage,
    concurrency,
  };
}

function isStageNumber(value: unknown): value is StageNumber {
  return value === 1 || value === 2 || value === 3;
}

function normalizeStage(value: unknown): StageNumber {
  const numeric = typeof value === "string" ? Number(value.replace(/^stage-/, "")) : Number(value);
  if (!isStageNumber(numeric)) {
    throw new Error(`Invalid dataset stage: ${String(value)}`);
  }
  return numeric;
}

function normalizeCandidate(value: any): Candidate {
  return {
    output: value?.output ?? null,
    valid: typeof value?.valid === "boolean" ? value.valid : true,
    truncated: typeof value?.truncated === "boolean" ? value.truncated : false,
    zodErrorPaths: Array.isArray(value?.zodErrorPaths) ? value.zodErrorPaths.map(String) : [],
  };
}

function normalizeDatasetLine(raw: any): NormalizedItem {
  const stage = normalizeStage(raw.stage);
  const legacyMap = raw.hiddenModelMap || raw.modelMap;
  const modelMap = raw._model || legacyMap;
  if (!modelMap?.A || !modelMap?.B) {
    throw new Error(`Dataset item ${raw.caseId || raw.itemId || "<unknown>"} is missing _model/hiddenModelMap A/B mapping.`);
  }

  const caseId = String(raw.caseId || raw.itemId || `${stage}-${crypto.randomUUID()}`);
  const A = raw.A ? normalizeCandidate(raw.A) : normalizeCandidate({
    output: raw.outputA,
    valid: raw.metricsA?.valid,
    truncated: raw.metricsA?.truncated,
    zodErrorPaths: raw.metricsA?.zodErrorPaths,
  });
  const B = raw.B ? normalizeCandidate(raw.B) : normalizeCandidate({
    output: raw.outputB,
    valid: raw.metricsB?.valid,
    truncated: raw.metricsB?.truncated,
    zodErrorPaths: raw.metricsB?.zodErrorPaths,
  });

  return {
    caseId,
    stage,
    stageName: String(raw.stageName || stageNames[stage]),
    input: raw.input ?? null,
    A,
    B,
    modelMap: {
      A: String(modelMap.A),
      B: String(modelMap.B),
    },
    swapId: raw.swapId ? String(raw.swapId) : undefined,
  };
}

async function loadDataset(stageFilter: "1" | "2" | "3" | "all", limit?: number) {
  const text = await readFile(datasetPath, "utf8").catch((err) => {
    throw new Error(`Missing judge dataset at ${datasetPath}. Run the benchmark/judge export first. ${err instanceof Error ? err.message : ""}`);
  });
  const items = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      try {
        return normalizeDatasetLine(JSON.parse(line));
      } catch (err) {
        throw new Error(`Invalid dataset JSONL line ${index + 1}: ${err instanceof Error ? err.message : String(err)}`);
      }
    })
    .filter((item) => stageFilter === "all" || item.stage === Number(stageFilter));

  return typeof limit === "number" ? items.slice(0, limit) : items;
}

function blindItem(item: NormalizedItem) {
  return {
    caseId: item.caseId,
    stage: item.stage,
    stageName: item.stageName,
    input: item.input,
    A: item.A,
    B: item.B,
  };
}

function usageNumber(usage: any, ...keys: string[]): number {
  for (const key of keys) {
    const value = usage?.[key];
    if (typeof value === "number") return value;
  }
  return 0;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetry(err: unknown) {
  const text = err instanceof Error ? err.message : String(err);
  return /429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|DEADLINE|parse|validation|valid/i.test(text);
}

function safeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]/g, "_");
}

async function callJudge({
  ai,
  model,
  instruction,
  item,
}: {
  ai: GoogleGenAI;
  model: string;
  instruction: string;
  item: NormalizedItem;
}): Promise<StoredVerdict> {
  const responseSchema = toResponseSchema(VerdictSchema, "Verdict");
  const blindedPayload = blindItem(item);
  const prompt = JSON.stringify(blindedPayload, null, 2);
  let lastError = "";
  let lastMetrics: Partial<StoredVerdict["metrics"]> = {};

  for (let attempt = 0; attempt <= 3; attempt += 1) {
    if (attempt > 0) {
      await wait(600 * 2 ** (attempt - 1));
    }

    const startedAt = performance.now();
    let ttftMs = 0;
    let rawText = "";
    let finishReason: string | null = null;
    let usageMetadata: any = null;

    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents: prompt,
        config: {
          systemInstruction: instruction,
          temperature: JUDGE_TEMPERATURE,
          responseMimeType: "application/json",
          responseSchema: responseSchema as any,
          thinkingConfig: {
            thinkingLevel: JUDGE_THINKING_LEVEL,
          },
        },
      });

      for await (const chunk of stream) {
        if (ttftMs === 0) ttftMs = performance.now() - startedAt;
        rawText += chunk.text || "";
        const candidateFinishReason = chunk.candidates?.[0]?.finishReason || null;
        if (candidateFinishReason) finishReason = String(candidateFinishReason);
        if (chunk.usageMetadata) usageMetadata = chunk.usageMetadata;
      }

      const promptTokens = usageNumber(usageMetadata, "promptTokenCount", "total_input_tokens");
      const outputTokens = usageNumber(usageMetadata, "responseTokenCount", "candidatesTokenCount", "total_output_tokens");
      const thoughtTokens = usageNumber(usageMetadata, "thoughtsTokenCount", "total_thought_tokens");
      const metrics = {
        finishReason,
        truncated: finishReason === "MAX_TOKENS",
        promptTokens,
        outputTokens,
        thoughtTokens,
        ttftMs,
        totalMs: performance.now() - startedAt,
        retries: attempt,
        costUsd: judgeCostUsd(model, promptTokens, outputTokens, thoughtTokens),
        thinkingLevel: JUDGE_THINKING_LABEL,
      };
      lastMetrics = metrics;

      const parsed = JSON.parse(rawText);
      const validation = VerdictSchema.safeParse(parsed);
      if (!validation.success) {
        throw new Error(`Judge validation failed: ${validation.error.issues.map((issue) => issue.path.join(".")).join(", ")}`);
      }

      const verdict = validation.data;
      const winnerLabel = verdict.winner;
      const trueModelWinner = winnerLabel === "tie" ? "tie" : item.modelMap[winnerLabel];

      return {
        caseId: item.caseId,
        stage: item.stage,
        stageName: item.stageName,
        swapId: item.swapId,
        judgeModel: model,
        modelMap: item.modelMap,
        winnerLabel,
        trueModelWinner,
        verdict,
        metrics,
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (attempt < 3 && shouldRetry(err)) {
        continue;
      }
      throw Object.assign(new Error(lastError), { metrics: lastMetrics });
    }
  }

  throw new Error(lastError || "Judge call failed.");
}

async function writeStoredVerdict(verdict: AnyStoredVerdict) {
  await mkdir(verdictRoot, { recursive: true });
  await writeFile(
    path.join(verdictRoot, `${safeFileName(verdict.caseId)}.json`),
    `${JSON.stringify(verdict, null, 2)}\n`,
    "utf8"
  );
}

function mean(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function renderDashboard(rows: AnyStoredVerdict[], total: number) {
  const successful = rows.filter((row): row is StoredVerdict => "verdict" in row);
  const failures = rows.length - successful.length;
  const retries = rows.reduce((sum, row) => sum + (row.metrics.retries || 0), 0);
  const cost = rows.reduce((sum, row) => sum + (row.metrics.costUsd || 0), 0);
  const confidence = mean(successful.map((row) => confidenceValue[row.verdict.confidence]));

  const stageTallies = new Map<string, number>();
  for (const row of successful) {
    if (row.trueModelWinner !== "tie") {
      const key = `stage-${row.stage}:${row.trueModelWinner}`;
      stageTallies.set(key, (stageTallies.get(key) || 0) + 1);
    }
  }

  const tallyLines = [...stageTallies.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `  ${key}: ${value}`);

  return [
    "EuclidPro LLM-as-Judge",
    `Judged: ${rows.length}/${total}`,
    `Failures: ${failures}`,
    `Mean confidence: ${confidence.toFixed(2)} (low=1, medium=2, high=3)`,
    `Retries: ${retries}`,
    `Judge cost: $${cost.toFixed(6)}`,
    "",
    "True-model wins:",
    ...(tallyLines.length ? tallyLines : ["  none yet"]),
  ].join("\n");
}

async function readOptionalJson(filePath: string): Promise<any | null> {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

function costDeltaForStage(summary: any, stage: StageNumber) {
  const groups = Array.isArray(summary?.groups) ? summary.groups : [];
  const g25 = groups.find((group: any) => String(group.model).includes("2.5") && String(group.stage).endsWith(String(stage)));
  const g35 = groups.find((group: any) => String(group.model).includes("3.5") && String(group.stage).endsWith(String(stage)));
  if (!g25 || !g35) return null;
  const projectedCourses = Number(summary.projectedCourses || 1000);
  const cost25 = Number(g25.projectedCostForCoursesUsd ?? g25.totalCostUsd ?? 0) / projectedCourses;
  const cost35 = Number(g35.projectedCostForCoursesUsd ?? g35.totalCostUsd ?? 0) / projectedCourses;
  return {
    "gemini-2.5-flash": cost25,
    "gemini-3.5-flash": cost35,
    delta35Minus25: cost35 - cost25,
  };
}

function determinismNoisePct(determinism: any) {
  if (!Array.isArray(determinism) || determinism.length === 0) return null;
  const variance = mean(determinism.map((row: any) => {
    const unique = Number(row.uniqueOutputCount || 1);
    return Math.max(0, unique - 1) / 5;
  }));
  return variance * 100;
}

function aggregate(rows: AnyStoredVerdict[], summary: any, determinism: any) {
  const successful = rows.filter((row): row is StoredVerdict => "verdict" in row);
  const stages: Record<string, any> = {};
  const allModels = new Set<string>();
  const noisePct = determinismNoisePct(determinism);

  for (const row of successful) {
    allModels.add(row.modelMap.A);
    allModels.add(row.modelMap.B);
    const key = String(row.stage);
    stages[key] ||= {
      stage: row.stage,
      stageName: row.stageName,
      total: 0,
      ties: 0,
      wins: {} as Record<string, number>,
      scores: {} as Record<string, Record<string, number[]>>,
      confidenceValues: [] as number[],
      costDeltaPerCourse: costDeltaForStage(summary, row.stage),
    };
    const stage = stages[key];
    stage.total += 1;
    stage.confidenceValues.push(confidenceValue[row.verdict.confidence]);
    if (row.trueModelWinner === "tie") {
      stage.ties += 1;
    } else {
      stage.wins[row.trueModelWinner] = (stage.wins[row.trueModelWinner] || 0) + 1;
    }

    for (const label of ["A", "B"] as const) {
      const model = row.modelMap[label];
      stage.scores[model] ||= {
        schemaAdherence: [],
        fieldCorrectness: [],
        contentQuality: [],
        pedagogicalSoundness: [],
      };
      for (const dimension of Object.keys(stage.scores[model])) {
        stage.scores[model][dimension].push(row.verdict.scores[label][dimension as keyof typeof row.verdict.scores.A]);
      }
    }
  }

  for (const stage of Object.values(stages) as any[]) {
    const nonTieTotal = Math.max(1, stage.total - stage.ties);
    stage.winRates = Object.fromEntries(
      [...allModels].map((model) => [model, ((stage.wins[model] || 0) / nonTieTotal) * 100])
    );
    stage.meanScores = Object.fromEntries(
      Object.entries(stage.scores).map(([model, dims]: [string, any]) => [
        model,
        Object.fromEntries(Object.entries(dims).map(([dim, values]: [string, any]) => [dim, mean(values)])),
      ])
    );
    stage.meanConfidence = mean(stage.confidenceValues);
    const winValues = Object.values(stage.wins) as number[];
    const marginPct = winValues.length >= 2
      ? (Math.abs(winValues[0] - winValues[1]) / nonTieTotal) * 100
      : (Math.max(...winValues, 0) / nonTieTotal) * 100;
    stage.winMarginPct = marginPct;
    const stageNoisePct = noisePct;
    stage.tossUp = stageNoisePct === null ? false : marginPct <= stageNoisePct;
    stage.tossUpReason = stage.tossUp
      ? `Win margin ${marginPct.toFixed(1)}% is within determinism variance ${stageNoisePct!.toFixed(1)}%; decide on cost, not quality.`
      : null;
  }

  const overallWins = new Map<string, number>();
  for (const stage of Object.values(stages) as any[]) {
    for (const [model, wins] of Object.entries(stage.wins)) {
      overallWins.set(model, (overallWins.get(model) || 0) + Number(wins));
    }
  }
  const ranked = [...overallWins.entries()].sort((a, b) => b[1] - a[1]);
  const recommendation = ranked.length === 0
    ? "No successful verdicts were produced."
    : ranked.length > 1 && ranked[0][1] === ranked[1][1]
      ? "Overall result is tied; decide by cost and operational preference."
      : `${ranked[0][0]} is recommended overall based on true-model judge wins.`;

  return {
    generatedAt: new Date().toISOString(),
    totalItems: rows.length,
    successfulItems: successful.length,
    failedItems: rows.length - successful.length,
    determinismNoisePct: noisePct,
    stages,
    swapBias: swapBias(successful),
    recommendation,
  };
}

function swapBias(rows: StoredVerdict[]) {
  const swapped = rows.filter((row) => row.swapId);
  const nonTie = swapped.filter((row) => row.winnerLabel !== "tie");
  const labelWins = {
    A: nonTie.filter((row) => row.winnerLabel === "A").length,
    B: nonTie.filter((row) => row.winnerLabel === "B").length,
  };
  const total = labelWins.A + labelWins.B;
  const labelPreferenceRate = total ? Math.max(labelWins.A, labelWins.B) / total : null;
  const warning = labelPreferenceRate !== null && labelPreferenceRate > 0.55;
  const groups = new Map<string, StoredVerdict[]>();
  for (const row of swapped) {
    groups.set(row.swapId!, [...(groups.get(row.swapId!) || []), row]);
  }
  const consistencyRows = [...groups.values()].filter((group) => group.length > 1);
  const modelConsistentCount = consistencyRows.filter((group) => {
    const winners = new Set(group.map((row) => row.trueModelWinner).filter((winner) => winner !== "tie"));
    return winners.size <= 1;
  }).length;

  return {
    swapItems: swapped.length,
    swapGroups: groups.size,
    labelWins,
    labelPreferenceRate,
    modelConsistentGroups: modelConsistentCount,
    modelConsistencyRate: consistencyRows.length ? modelConsistentCount / consistencyRows.length : null,
    warning: warning ? "Position-bias warning: one label won more than 55% across swapped items." : null,
  };
}

function verdictMarkdown(aggregateResult: ReturnType<typeof aggregate>) {
  const lines = [
    "# EuclidPro Judge Verdict",
    "",
    `Generated: ${aggregateResult.generatedAt}`,
    `Items: ${aggregateResult.successfulItems}/${aggregateResult.totalItems} successful`,
    "",
    `Overall recommendation: **${aggregateResult.recommendation}**`,
    "",
  ];

  if (aggregateResult.determinismNoisePct === null) {
    lines.push("Determinism reference: unavailable. Toss-up flags requiring determinism variance were not applied.", "");
  } else {
    lines.push(`Determinism variance reference: ${aggregateResult.determinismNoisePct.toFixed(1)}%`, "");
  }

  lines.push("## Per Stage", "");
  for (const stage of Object.values(aggregateResult.stages) as any[]) {
    lines.push(`### Stage ${stage.stage} — ${stage.stageName}`, "");
    lines.push(`- Total judged: ${stage.total}`);
    lines.push(`- Ties: ${stage.ties}`);
    lines.push(`- Mean confidence: ${stage.meanConfidence.toFixed(2)} (low=1, medium=2, high=3)`);
    lines.push(`- Win margin: ${stage.winMarginPct.toFixed(1)}%`);
    if (stage.tossUpReason) lines.push(`- Toss-up: ${stage.tossUpReason}`);
    if (stage.costDeltaPerCourse) {
      lines.push(`- Per-course cost estimate: 2.5=$${stage.costDeltaPerCourse["gemini-2.5-flash"].toFixed(6)}, 3.5=$${stage.costDeltaPerCourse["gemini-3.5-flash"].toFixed(6)}, delta=$${stage.costDeltaPerCourse.delta35Minus25.toFixed(6)}`);
    }
    lines.push("- Wins:");
    for (const [model, wins] of Object.entries(stage.wins)) {
      lines.push(`  - ${model}: ${wins} (${(stage.winRates[model] || 0).toFixed(1)}%)`);
    }
    lines.push("- Mean scores:");
    for (const [model, scores] of Object.entries(stage.meanScores) as any[]) {
      lines.push(`  - ${model}: schema ${scores.schemaAdherence.toFixed(2)}, field ${scores.fieldCorrectness.toFixed(2)}, content ${scores.contentQuality.toFixed(2)}, pedagogy ${scores.pedagogicalSoundness.toFixed(2)}`);
    }
    lines.push("");
  }

  lines.push("## Swap Bias", "");
  lines.push(`- Swap items: ${aggregateResult.swapBias.swapItems}`);
  lines.push(`- Swap groups: ${aggregateResult.swapBias.swapGroups}`);
  lines.push(`- Label wins: A=${aggregateResult.swapBias.labelWins.A}, B=${aggregateResult.swapBias.labelWins.B}`);
  lines.push(`- Label preference rate: ${aggregateResult.swapBias.labelPreferenceRate === null ? "n/a" : `${(aggregateResult.swapBias.labelPreferenceRate * 100).toFixed(1)}%`}`);
  lines.push(`- Model consistency rate: ${aggregateResult.swapBias.modelConsistencyRate === null ? "n/a" : `${(aggregateResult.swapBias.modelConsistencyRate * 100).toFixed(1)}%`}`);
  if (aggregateResult.swapBias.warning) lines.push(`- ${aggregateResult.swapBias.warning}`);

  return `${lines.join("\n")}\n`;
}

async function main() {
  const args = parseArgs();
  const instruction = await readFile(promptPath, "utf8").catch((err) => {
    throw new Error(`Missing judge prompt at ${promptPath}. ${err instanceof Error ? err.message : ""}`);
  });
  const dataset = await loadDataset(args.stage, args.limit);
  if (dataset.length === 0) {
    throw new Error("No judge dataset items matched the requested filters.");
  }
  const judgeModel = getJudgeModel();
  const judgeLocation = getJudgeLocation();
  const ai = new GoogleGenAI(getGoogleGenAIOptionsForLocation(judgeLocation));
  const limit = pLimit(args.concurrency);
  const rows: AnyStoredVerdict[] = [];

  const paint = () => {
    process.stdout.write("\x1Bc");
    process.stdout.write(`${renderDashboard(rows, dataset.length)}\n`);
  };
  paint();
  const timer = setInterval(paint, 1000);

  try {
    await Promise.all(dataset.map((item) => limit(async () => {
      try {
        const verdict = await callJudge({ ai, model: judgeModel, instruction, item });
        rows.push(verdict);
        await writeStoredVerdict(verdict);
      } catch (err: any) {
        const failed: FailedVerdict = {
          caseId: item.caseId,
          stage: item.stage,
          stageName: item.stageName,
          swapId: item.swapId,
          judgeModel,
          modelMap: item.modelMap,
          status: "FAILED",
          error: err instanceof Error ? err.message : String(err),
          metrics: err?.metrics || {},
        };
        rows.push(failed);
        await writeStoredVerdict(failed);
      }
    })));
  } finally {
    clearInterval(timer);
    paint();
  }

  const summary = await readOptionalJson(path.join(resultsRoot, "summary.json"));
  const determinism = await readOptionalJson(path.join(resultsRoot, "determinism.json"));
  const aggregated = aggregate(rows, summary, determinism);
  await writeFile(path.join(judgeRoot, "verdict-summary.json"), `${JSON.stringify(aggregated, null, 2)}\n`, "utf8");
  const markdown = verdictMarkdown(aggregated);
  await writeFile(path.join(judgeRoot, "VERDICT.md"), markdown, "utf8");
  console.log("\nVERDICT.md\n");
  console.log(markdown);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
