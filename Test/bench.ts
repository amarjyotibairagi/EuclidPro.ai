import pLimit from "p-limit";
import { fixtures, type CourseFixture } from "./fixtures.js";
import { CourseModulesSchema, SlideBlueprintSchema, SlideContentSchema, type CourseModules, type SlideBlueprint, type StageId } from "./schemas.js";
import { generateStructured, type StructuredCallResult } from "./ai.js";
import { MODELS, MODEL_KEYS, STAGES, vertexLocationForModel, type ModelKey } from "./config.js";
import { stage1Prompt, stage2Prompt, stage3Prompt, systemInstruction } from "./prompts.js";
import { ensureResultsDirs, writeJudgeDataset, writePairedArtifact, writeRawArtifact, writeSummary, type RawArtifact } from "./artifacts.js";
import { fieldChecks } from "./metrics.js";
import { startDashboard } from "./dashboard.js";
import { getVertexAdcConfig } from "./env.js";

type Args = {
  limit: number;
  stage: StageId | "all";
  model: ModelKey | "both";
  concurrency: number;
  courses: number;
};

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const get = (flag: string) => {
    const index = argv.indexOf(flag);
    return index >= 0 ? argv[index + 1] : undefined;
  };

  const stage = (get("--stage") || "all") as Args["stage"];
  const model = (get("--model") || "both") as Args["model"];
  const limit = Number(get("--limit") || fixtures.length);
  const concurrency = Number(get("--concurrency") || 5);
  const courses = Number(get("--courses") || 1000);

  if (![...STAGES, "all"].includes(stage)) {
    throw new Error("--stage must be 1, 2, 3, or all.");
  }
  if (![...MODEL_KEYS, "both"].includes(model)) {
    throw new Error("--model must be 2.5, 3.5, or both.");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("--limit must be a positive integer.");
  }
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new Error("--concurrency must be a positive integer.");
  }
  if (!Number.isInteger(courses) || courses < 1) {
    throw new Error("--courses must be a positive integer.");
  }

  return { limit, stage, model, concurrency, courses };
}

function selectedStages(stage: Args["stage"]): StageId[] {
  return stage === "all" ? STAGES : [stage];
}

function requiredStages(stage: Args["stage"]): StageId[] {
  if (stage === "all") return STAGES;
  if (stage === "1") return ["1"];
  if (stage === "2") return ["1", "2"];
  return ["1", "2", "3"];
}

function selectedModels(model: Args["model"]): ModelKey[] {
  return model === "both" ? MODEL_KEYS : [model];
}

function cascadeResult(modelKey: ModelKey, stage: StageId, reason: string): StructuredCallResult {
  const model = MODELS[modelKey];
  return {
    model,
    modelKey,
    stage,
    thinkingLevel: stage === "1" ? "HIGH" : "MEDIUM",
    valid: false,
    parsed: null,
    rawText: "",
    zodErrorPaths: [`cascade:${reason}`],
    finishReason: null,
    truncated: false,
    ttftMs: 0,
    totalMs: 0,
    promptTokens: 0,
    outputTokens: 0,
    thoughtTokens: 0,
    retries: 0,
    costUsd: 0,
    request: {
      model,
      prompt: "",
      systemInstruction: "",
      responseMimeType: "application/json",
      responseSchema: {},
      thinkingLevel: stage === "1" ? "HIGH" : "MEDIUM",
      location: vertexLocationForModel(model),
    },
    rawChunks: [],
    error: `Cascade failure: ${reason}`,
  };
}

async function recordArtifact({
  artifacts,
  caseId,
  stage,
  modelKey,
  input,
  dependencyInput,
  result,
  cascadeFailure,
}: {
  artifacts: RawArtifact[];
  caseId: string;
  stage: StageId;
  modelKey: ModelKey;
  input: CourseFixture;
  dependencyInput?: unknown;
  result: StructuredCallResult;
  cascadeFailure?: boolean;
}) {
  const artifact: RawArtifact = {
    caseId,
    stage,
    modelKey,
    input,
    dependencyInput,
    result,
    cascadeFailure,
    fieldChecks: fieldChecks(stage, result.parsed),
  };
  artifacts.push(artifact);
  await writeRawArtifact(artifact);
}

async function runCaseModel({
  input,
  modelKey,
  args,
  artifacts,
}: {
  input: CourseFixture;
  modelKey: ModelKey;
  args: Args;
  artifacts: RawArtifact[];
}) {
  const requested = new Set(selectedStages(args.stage));
  let course: CourseModules | null = null;
  let slideBlueprint: SlideBlueprint | null = null;

  for (const stage of requiredStages(args.stage)) {
    if (stage === "1") {
      const result = await generateStructured({
        modelKey,
        stage,
        schema: CourseModulesSchema,
        schemaName: "CourseModules",
        prompt: stage1Prompt(input),
        systemInstruction: systemInstruction("Stage 1 CourseModules"),
      });
      if (result.valid) {
        course = result.parsed as CourseModules;
      }
      if (requested.has(stage)) {
        await recordArtifact({ artifacts, caseId: input.caseId, stage, modelKey, input, result });
      }
      continue;
    }

    if (stage === "2") {
      if (!course) {
        if (requested.has(stage)) {
          await recordArtifact({
            artifacts,
            caseId: input.caseId,
            stage,
            modelKey,
            input,
            result: cascadeResult(modelKey, stage, "stage1-invalid"),
            cascadeFailure: true,
          });
        }
        continue;
      }

      const result = await generateStructured({
        modelKey,
        stage,
        schema: SlideBlueprintSchema,
        schemaName: "SlideBlueprint",
        prompt: stage2Prompt(input, course),
        systemInstruction: systemInstruction("Stage 2 SlideBlueprint"),
      });
      if (result.valid) {
        slideBlueprint = result.parsed as SlideBlueprint;
      }
      if (requested.has(stage)) {
        await recordArtifact({ artifacts, caseId: input.caseId, stage, modelKey, input, dependencyInput: course.modules[0], result });
      }
      continue;
    }

    if (!course || !slideBlueprint) {
      if (requested.has(stage)) {
        await recordArtifact({
          artifacts,
          caseId: input.caseId,
          stage,
          modelKey,
          input,
          result: cascadeResult(modelKey, stage, course ? "stage2-invalid" : "stage1-invalid"),
          cascadeFailure: true,
        });
      }
      continue;
    }

    const result = await generateStructured({
      modelKey,
      stage,
      schema: SlideContentSchema,
      schemaName: "SlideContent",
      prompt: stage3Prompt(input, course, slideBlueprint),
      systemInstruction: systemInstruction("Stage 3 SlideContent"),
    });
    if (requested.has(stage)) {
      await recordArtifact({ artifacts, caseId: input.caseId, stage, modelKey, input, dependencyInput: slideBlueprint.slides[0], result });
    }
  }
}

async function writePairedOutputs(inputs: CourseFixture[], stages: StageId[], modelKeys: ModelKey[], artifacts: RawArtifact[]) {
  if (!modelKeys.includes("2.5") || !modelKeys.includes("3.5")) {
    return [];
  }

  const pairedItems: any[] = [];
  for (const stage of stages) {
    for (const input of inputs) {
      const a25 = artifacts.find((artifact) => artifact.caseId === input.caseId && artifact.stage === stage && artifact.modelKey === "2.5");
      const a35 = artifacts.find((artifact) => artifact.caseId === input.caseId && artifact.stage === stage && artifact.modelKey === "3.5");
      if (a25 && a35) {
        pairedItems.push(await writePairedArtifact(stage, input.caseId, input, a25, a35));
      }
    }
  }
  await writeJudgeDataset(pairedItems);
  return pairedItems;
}

async function main() {
  const args = parseArgs();
  getVertexAdcConfig();
  await ensureResultsDirs();

  const inputs = fixtures.slice(0, Math.min(args.limit, fixtures.length));
  const stages = selectedStages(args.stage);
  const models = selectedModels(args.model);
  const artifacts: RawArtifact[] = [];
  const dashboardState = {
    totalByModel: Object.fromEntries(
      models.map((modelKey) => [MODELS[modelKey], inputs.length * stages.length])
    ) as any,
    artifacts,
    startedAt: performance.now(),
  };
  const stopDashboard = startDashboard(dashboardState);
  const limit = pLimit(args.concurrency);

  try {
    await Promise.all(
      inputs.flatMap((input) =>
        models.map((modelKey) =>
          limit(() => runCaseModel({ input, modelKey, args, artifacts }))
        )
      )
    );
  } finally {
    stopDashboard();
  }

  await writePairedOutputs(inputs, stages, models, artifacts);
  const { markdown } = await writeSummary(artifacts, args.courses);
  console.log("\nSummary written to results/summary.md\n");
  console.log(markdown);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
