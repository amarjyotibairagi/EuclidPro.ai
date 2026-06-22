import { createHash } from "node:crypto";
import { z } from "zod/v3";
import { fixtures } from "./fixtures.js";
import { generateStructured } from "./ai.js";
import { MODEL_KEYS } from "./config.js";
import { CourseModulesSchema, SlideContentSchema } from "./schemas.js";
import { stage1Prompt, systemInstruction } from "./prompts.js";
import { ensureResultsDirs, writeJson, resultsRoot } from "./artifacts.js";
import path from "node:path";
import { getVertexAdcConfig } from "./env.js";

function hash(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);
}

async function determinism() {
  await ensureResultsDirs();
  const rows: any[] = [];
  for (const modelKey of MODEL_KEYS) {
    for (const fixture of fixtures.slice(0, 5)) {
      const outputs = [];
      for (let run = 1; run <= 5; run += 1) {
        const result = await generateStructured({
          modelKey,
          stage: "1",
          schema: CourseModulesSchema,
          schemaName: "CourseModules",
          prompt: stage1Prompt(fixture),
          systemInstruction: systemInstruction("Determinism Stage 1"),
        });
        outputs.push(result);
      }
      rows.push({
        model: outputs[0]?.model,
        caseId: fixture.caseId,
        validRate: outputs.filter((row) => row.valid).length / outputs.length,
        uniqueOutputCount: new Set(outputs.map((row) => hash(row.parsed || row.rawText))).size,
        hashes: outputs.map((row) => hash(row.parsed || row.rawText)),
      });
    }
  }
  await writeJson(path.join(resultsRoot, "determinism.json"), rows);
  console.log(`Wrote ${rows.length} determinism rows.`);
}

function nestedSchema(depth: number, width: number): z.ZodTypeAny {
  let child: z.ZodTypeAny = z.object({
    label: z.string().min(1).max(80),
    score: z.number().int().min(0).max(100),
  }).strict();

  for (let level = 0; level < depth; level += 1) {
    child = z.object({
      section: z.string().min(1).max(80),
      items: z.array(child).min(Math.min(2, width)).max(width),
    }).strict();
  }

  return z.object({
    title: z.string().min(3).max(120),
    tree: child,
  }).strict();
}

async function schemaStress() {
  await ensureResultsDirs();
  const rows: any[] = [];
  for (const modelKey of MODEL_KEYS) {
    for (const depth of [1, 2, 3, 4, 5]) {
      for (const width of [3, 5, 8]) {
        const schema = nestedSchema(depth, width);
        const result = await generateStructured({
          modelKey,
          stage: "1",
          schema,
          schemaName: `StressD${depth}W${width}`,
          prompt: `Return a nested training outline JSON object. Depth=${depth}. Width=${width}. Every array should use the maximum allowed item count.`,
          systemInstruction: systemInstruction("Schema Stress"),
        });
        rows.push({
          model: result.model,
          depth,
          width,
          valid: result.valid,
          truncated: result.truncated,
          zodErrorPaths: result.zodErrorPaths,
          totalMs: result.totalMs,
          costUsd: result.costUsd,
        });
      }
    }
  }
  await writeJson(path.join(resultsRoot, "schema-stress.json"), rows);
  console.log(`Wrote ${rows.length} schema-stress rows.`);
}

async function truncation() {
  await ensureResultsDirs();
  const TruncationSchema = z.object({
    slides: z.array(SlideContentSchema.extend({
      body: z.string().min(3000).max(8000),
      speakerNotes: z.string().min(3000).max(8000),
    }).strict()).min(8).max(12),
  }).strict();

  const rows = [];
  for (const modelKey of MODEL_KEYS) {
    const result = await generateStructured({
      modelKey,
      stage: "3",
      schema: TruncationSchema,
      schemaName: "TruncationProbe",
      prompt: "Generate 12 very detailed slide content objects about advanced emergency response training. Push output length while staying valid.",
      systemInstruction: systemInstruction("Truncation Probe"),
    });
    rows.push({
      model: result.model,
      valid: result.valid,
      truncated: result.truncated,
      finishReason: result.finishReason,
      promptTokens: result.promptTokens,
      outputTokens: result.outputTokens,
      thoughtTokens: result.thoughtTokens,
      zodErrorPaths: result.zodErrorPaths,
    });
  }
  await writeJson(path.join(resultsRoot, "truncation-probe.json"), rows);
  console.log(`Wrote ${rows.length} truncation probe rows.`);
}

async function main() {
  getVertexAdcConfig();
  const mode = process.argv[2];
  if (mode === "determinism") return determinism();
  if (mode === "schema-stress") return schemaStress();
  if (mode === "truncation") return truncation();
  throw new Error("Usage: tsx Test/extra.ts determinism|schema-stress|truncation");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
