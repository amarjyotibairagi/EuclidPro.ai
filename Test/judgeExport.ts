import { fixtures } from "./fixtures.js";
import { MODELS, STAGES } from "./config.js";
import { ensureResultsDirs, readRawArtifact, writeJudgeDataset, writePairedArtifact } from "./artifacts.js";

async function main() {
  await ensureResultsDirs();
  const pairedItems: any[] = [];
  for (const stage of STAGES) {
    for (const fixture of fixtures) {
      const a25 = await readRawArtifact(MODELS["2.5"], stage, fixture.caseId);
      const a35 = await readRawArtifact(MODELS["3.5"], stage, fixture.caseId);
      if (a25 && a35) {
        pairedItems.push(await writePairedArtifact(stage, fixture.caseId, fixture, a25, a35));
      }
    }
  }
  await writeJudgeDataset(pairedItems);
  console.log(`Exported ${pairedItems.length} paired judge items.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
