import { average, percentile } from "./metrics.js";
import type { RawArtifact } from "./artifacts.js";
import type { ModelName } from "./config.js";

export type DashboardState = {
  totalByModel: Record<ModelName, number>;
  artifacts: RawArtifact[];
  startedAt: number;
};

export function renderDashboard(state: DashboardState) {
  const lines = [
    "EuclidPro model benchmark",
    `Elapsed: ${Math.round((performance.now() - state.startedAt) / 1000)}s`,
    "",
    "| Model | Completed | Valid % | Avg ms | P95 ms | Avg TTFT | Cost USD | Truncations |",
    "|---|---:|---:|---:|---:|---:|---:|---:|",
  ];

  for (const model of Object.keys(state.totalByModel) as ModelName[]) {
    const rows = state.artifacts.filter((row) => row.result.model === model);
    const total = state.totalByModel[model];
    const validPct = rows.length ? (rows.filter((row) => row.result.valid).length / rows.length) * 100 : 0;
    const totalCost = rows.reduce((sum, row) => sum + row.result.costUsd, 0);
    lines.push([
      model,
      `${rows.length}/${total}`,
      validPct.toFixed(1),
      Math.round(average(rows.map((row) => row.result.totalMs))),
      Math.round(percentile(rows.map((row) => row.result.totalMs), 95)),
      Math.round(average(rows.map((row) => row.result.ttftMs))),
      totalCost.toFixed(6),
      rows.filter((row) => row.result.truncated).length,
    ].join(" | ").replace(/^/, "| ").replace(/$/, " |"));
  }

  return lines.join("\n");
}

export function startDashboard(state: DashboardState) {
  const paint = () => {
    process.stdout.write("\x1Bc");
    process.stdout.write(`${renderDashboard(state)}\n`);
  };
  paint();
  const timer = setInterval(paint, 1000);
  return () => {
    clearInterval(timer);
    paint();
  };
}
