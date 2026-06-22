# EuclidPro Model Benchmark

This folder contains the root-level model-selection benchmark for strict structured-output adherence.

## Requirements

The benchmark uses Vertex AI through Google Application Default Credentials.
Authenticate the machine first:

```bash
gcloud auth application-default login
```

Then set project/location in root `.env` or the environment:

```bash
GOOGLE_CLOUD_PROJECT_ID=project-c3b04266-f67c-41d9-901
GEMINI_2_5_LOCATION=global
GEMINI_3_5_LOCATION=us
JUDGE_MODEL=gemini-3.1-pro-preview
JUDGE_LOCATION=global
```

## Commands

```bash
npm run verify
npm run bench:smoke
npm run bench -- --stage all --model both
npm run bench -- --limit 10 --stage 1 --model 3.5
npm run bench -- --courses 1000
npm run judge:export
npm run judge -- --limit 3
```

Optional extra probes:

```bash
npm run bench:determinism
npm run bench:stress
npm run bench:truncation
```

## Outputs

All outputs are written under `results/`:

- `results/raw/<model>/stage-<stage>/<caseId>.json`
- `results/paired/stage-<stage>/<caseId>.json`
- `results/summary.json`
- `results/summary.md`
- `results/judge/dataset.jsonl`
- `results/judge/JUDGE_PROMPT.md`

Re-running overwrites the same per-case result files.

## Judge Runner

`npm run judge` reads `results/judge/JUDGE_PROMPT.md` at runtime and evaluates
`results/judge/dataset.jsonl` without sending model identities to the judge. The default
judge is `gemini-3.1-pro-preview` on Vertex location `global`; override it with
`JUDGE_MODEL` and `JUDGE_LOCATION`.

Using a neutral judge avoids direct contestant self-preference. A different-family judge
such as a non-Gemini model can further reduce family bias later if you want an additional
audit pass.
