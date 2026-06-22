import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { VerifySchema } from "./schemas.js";
import { generateStructured } from "./ai.js";
import { MODELS, MODEL_KEYS } from "./config.js";
import { getVertexAdcConfig } from "./env.js";

const require = createRequire(import.meta.url);

function getGenaiVersion() {
  let current = dirname(require.resolve("@google/genai"));
  for (let i = 0; i < 6; i += 1) {
    const candidate = join(current, "package.json");
    if (existsSync(candidate)) {
      return (JSON.parse(readFileSync(candidate, "utf8")) as { version: string }).version;
    }
    current = dirname(current);
  }
  return "unknown";
}

async function main() {
  console.log(`@google/genai version: ${getGenaiVersion()}`);
  const config = getVertexAdcConfig();
  console.log(`Vertex ADC mode: project=${config.project}, location=${config.location}`);

  for (const modelKey of MODEL_KEYS) {
    const result = await generateStructured({
      modelKey,
      stage: "verify",
      schema: VerifySchema,
      schemaName: "Verify",
      systemInstruction: "Return strict JSON only.",
      prompt: `Return JSON with ok=true, model="${MODELS[modelKey]}", and items=["schema","thinking"].`,
    });
    console.log(`${MODELS[modelKey]} thinking=${result.thinkingLevel} valid=${result.valid} finish=${result.finishReason}`);
    if (!result.valid) {
      console.error(result.error || result.zodErrorPaths.join(", "));
      process.exitCode = 1;
      return;
    }
  }

  console.log("Verify passed for both models.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
