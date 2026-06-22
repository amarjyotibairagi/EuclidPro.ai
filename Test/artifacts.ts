import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CourseFixture } from "./fixtures.js";
import { average, fieldChecks, percentile } from "./metrics.js";
import type { StageId } from "./schemas.js";
import type { StructuredCallResult } from "./ai.js";
import type { ModelKey } from "./config.js";

export type RawArtifact = {
  caseId: string;
  stage: StageId;
  modelKey: ModelKey;
  input: CourseFixture;
  dependencyInput?: unknown;
  result: StructuredCallResult;
  cascadeFailure?: boolean;
  fieldChecks: ReturnType<typeof fieldChecks>;
};

export const resultsRoot = path.resolve("results");

export async function ensureResultsDirs() {
  await mkdir(path.join(resultsRoot, "raw"), { recursive: true });
  await mkdir(path.join(resultsRoot, "paired"), { recursive: true });
  await mkdir(path.join(resultsRoot, "judge"), { recursive: true });
}

export async function writeJson(filePath: string, data: unknown) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

export async function writeRawArtifact(artifact: RawArtifact) {
  const filePath = path.join(
    resultsRoot,
    "raw",
    artifact.result.model,
    `stage-${artifact.stage}`,
    `${artifact.caseId}.json`
  );
  await writeJson(filePath, artifact);
}

export async function readRawArtifact(model: string, stage: StageId, caseId: string): Promise<RawArtifact | null> {
  const filePath = path.join(resultsRoot, "raw", model, `stage-${stage}`, `${caseId}.json`);
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as RawArtifact;
  } catch {
    return null;
  }
}

export async function writePairedArtifact(stage: StageId, caseId: string, input: CourseFixture, a25: RawArtifact, a35: RawArtifact) {
  const paired = {
    stage,
    caseId,
    input,
    models: {
      "gemini-2.5-flash": {
        output: a25.result.parsed,
        rawText: a25.result.rawText,
        metrics: metricBlock(a25),
        fieldChecks: a25.fieldChecks,
      },
      "gemini-3.5-flash": {
        output: a35.result.parsed,
        rawText: a35.result.rawText,
        metrics: metricBlock(a35),
        fieldChecks: a35.fieldChecks,
      },
    },
  };
  await writeJson(path.join(resultsRoot, "paired", `stage-${stage}`, `${caseId}.json`), paired);
  return paired;
}

function metricBlock(artifact: RawArtifact) {
  const result = artifact.result;
  return {
    valid: result.valid,
    zodErrorPaths: result.zodErrorPaths,
    finishReason: result.finishReason,
    truncated: result.truncated,
    ttftMs: Math.round(result.ttftMs),
    totalMs: Math.round(result.totalMs),
    promptTokens: result.promptTokens,
    outputTokens: result.outputTokens,
    thoughtTokens: result.thoughtTokens,
    thinkingLevel: result.thinkingLevel,
    retries: result.retries,
    costUsd: Number(result.costUsd.toFixed(8)),
    cascadeFailure: !!artifact.cascadeFailure,
  };
}

export function summarizeArtifacts(artifacts: RawArtifact[], projectedCourses = 1000) {
  const byGroup = new Map<string, RawArtifact[]>();
  for (const artifact of artifacts) {
    const key = `${artifact.result.model}::stage-${artifact.stage}`;
    byGroup.set(key, [...(byGroup.get(key) || []), artifact]);
  }

  const groups = [...byGroup.entries()].map(([key, rows]) => {
    const [model, stage] = key.split("::");
    const validRows = rows.filter((row) => row.result.valid);
    const allChecks = rows.flatMap((row) => row.fieldChecks);
    const passedChecks = allChecks.filter((check) => check.passed).length;
    const fieldTotals = new Map<string, { passed: number; total: number }>();
    for (const check of allChecks) {
      const current = fieldTotals.get(check.field) || { passed: 0, total: 0 };
      current.total += 1;
      if (check.passed) current.passed += 1;
      fieldTotals.set(check.field, current);
    }

    const totalCosts = rows.map((row) => row.result.costUsd);
    const totalCost = totalCosts.reduce((sum, value) => sum + value, 0);
    const perCourseMultiplier = rows.length > 0 ? projectedCourses / rows.length : 0;

    return {
      model,
      stage,
      count: rows.length,
      validPct: rows.length ? (validRows.length / rows.length) * 100 : 0,
      fieldLevelAdherencePct: allChecks.length ? (passedChecks / allChecks.length) * 100 : 0,
      p50LatencyMs: percentile(rows.map((row) => row.result.totalMs), 50),
      p95LatencyMs: percentile(rows.map((row) => row.result.totalMs), 95),
      avgTtftMs: average(rows.map((row) => row.result.ttftMs)),
      totalCostUsd: totalCost,
      avgCostUsd: average(totalCosts),
      projectedCostForCoursesUsd: totalCost * perCourseMultiplier,
      truncationRatePct: rows.length ? (rows.filter((row) => row.result.truncated).length / rows.length) * 100 : 0,
      cascadeFailureCount: rows.filter((row) => row.cascadeFailure).length,
      fieldBreakdown: Object.fromEntries(
        [...fieldTotals.entries()].map(([field, value]) => [
          field,
          {
            passed: value.passed,
            total: value.total,
            pct: value.total ? (value.passed / value.total) * 100 : 0,
          },
        ])
      ),
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    projectedCourses,
    groups,
  };
}

export function summaryMarkdown(summary: ReturnType<typeof summarizeArtifacts>) {
  const lines = [
    "# EuclidPro Model Benchmark Summary",
    "",
    `Generated: ${summary.generatedAt}`,
    `Projection workload: ${summary.projectedCourses} courses`,
    "",
    "| Model | Stage | Calls | Valid % | Field Adherence % | P50 ms | P95 ms | Avg TTFT ms | Total Cost | Avg Cost | Truncation % | Cascade Failures |",
    "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  ];

  for (const group of summary.groups) {
    lines.push([
      group.model,
      group.stage.replace("stage-", ""),
      group.count,
      group.validPct.toFixed(1),
      group.fieldLevelAdherencePct.toFixed(1),
      Math.round(group.p50LatencyMs),
      Math.round(group.p95LatencyMs),
      Math.round(group.avgTtftMs),
      `$${group.totalCostUsd.toFixed(6)}`,
      `$${group.avgCostUsd.toFixed(6)}`,
      group.truncationRatePct.toFixed(1),
      group.cascadeFailureCount,
    ].join(" | ").replace(/^/, "| ").replace(/$/, " |"));
  }

  lines.push("", "## Field-Level Breakdown", "");
  for (const group of summary.groups) {
    lines.push(`### ${group.model} ${group.stage}`, "");
    for (const [field, value] of Object.entries(group.fieldBreakdown)) {
      lines.push(`- ${field}: ${value.passed}/${value.total} (${value.pct.toFixed(1)}%)`);
    }
    lines.push("");
  }

  return `${lines.join("\n")}\n`;
}

export async function writeSummary(artifacts: RawArtifact[], projectedCourses = 1000) {
  const summary = summarizeArtifacts(artifacts, projectedCourses);
  await writeJson(path.join(resultsRoot, "summary.json"), summary);
  const markdown = summaryMarkdown(summary);
  await writeFile(path.join(resultsRoot, "summary.md"), markdown, "utf8");
  return { summary, markdown };
}

function stableAB(stage: StageId, caseId: string): "25A" | "35A" {
  const sum = `${stage}:${caseId}`.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return sum % 2 === 0 ? "25A" : "35A";
}

export async function writeJudgeDataset(pairedItems: any[]) {
  const lines: string[] = [];
  for (const item of pairedItems) {
    const order = stableAB(item.stage, item.caseId);
    const model25 = item.models["gemini-2.5-flash"];
    const model35 = item.models["gemini-3.5-flash"];
    lines.push(JSON.stringify({
      itemId: `${item.stage}-${item.caseId}`,
      stage: item.stage,
      caseId: item.caseId,
      input: item.input,
      outputA: order === "25A" ? model25.output : model35.output,
      outputB: order === "25A" ? model35.output : model25.output,
      hiddenModelMap: {
        A: order === "25A" ? "gemini-2.5-flash" : "gemini-3.5-flash",
        B: order === "25A" ? "gemini-3.5-flash" : "gemini-2.5-flash",
      },
    }));
  }
  await writeFile(path.join(resultsRoot, "judge", "dataset.jsonl"), `${lines.join("\n")}\n`, "utf8");
  await writeFile(path.join(resultsRoot, "judge", "JUDGE_PROMPT.md"), judgePromptMarkdown(), "utf8");
}

function judgePromptMarkdown() {
  return `# EuclidPro LLM-as-Judge Prompt

You will receive one JSONL item at a time. Each item contains the same original course input and two anonymous model outputs labeled A and B.

Do not infer model identity. Judge only the visible output.

Score A and B from 1 to 5 on:

- schemaAdherence: Does the output satisfy the required stage schema and nested field constraints?
- fieldCorrectness: Are enum values, counts, required arrays, and required strings correct and useful?
- contentQuality: Is the content clear, specific, and professionally written?
- pedagogicalSoundness: Would the output support a coherent training-course generation pipeline?

Then choose a winner for this item: "A", "B", or "tie".

Return strict JSON only:

\`\`\`json
{
  "caseId": "string",
  "stage": "1|2|3",
  "scores": {
    "A": {
      "schemaAdherence": 1,
      "fieldCorrectness": 1,
      "contentQuality": 1,
      "pedagogicalSoundness": 1
    },
    "B": {
      "schemaAdherence": 1,
      "fieldCorrectness": 1,
      "contentQuality": 1,
      "pedagogicalSoundness": 1
    }
  },
  "rationale": {
    "A": "string",
    "B": "string"
  },
  "comparison": "string",
  "winner": "A|B|tie",
  "confidence": "low|medium|high",
  "flags": {
    "A": ["invalid|truncated|hallucination|filler|enum_misuse|id_mismatch|off_audience|weak_image_intent|empty_required"],
    "B": ["invalid|truncated|hallucination|filler|enum_misuse|id_mismatch|off_audience|weak_image_intent|empty_required"]
  }
}
\`\`\`
`;
}
