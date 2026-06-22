# Deployment Strategy — Euclid Pro

> **Purpose:** How to build, deploy, and operate the system.

## 1. Build

- **Single Docker image** — the same image runs as `web` (Next.js server) or `worker` (background jobs) based on entrypoint.
- **Build command:** from `frontend/`, run `npm run build` — type errors FAIL the build.
- **CI pipeline:** lint → type check → unit tests → integration tests → Playwright overflow tests → build image → push to registry.
- **No secrets baked into images.** Secrets injected at runtime from environment or a managed secret store.

## 2. Environments

| Env | Branch | DB | Purpose |
| --- | --- | --- | --- |
| local | any | local Postgres + local R2 emulator | Developer machines; seed includes demo tenant |
| dev | `main` | shared dev Postgres | Integration; tracks main |
| staging | `release/*` | staging Postgres (production-like data shapes) | Pre-production; tenant smoke tests |
| prod | tags | production Postgres | Customer-facing |

## 3. Migrations

- Drizzle migrations versioned in `frontend/drizzle/`.
- **CI gate:** staging migration must succeed before prod deployment is allowed.
- **Breaking changes:** behind feature flags or multi-step (add column → backfill → drop old column across releases).
- **Rollback:** every migration has a documented rollback script or revert plan; automated for simple changes where practical.

## 4. Deployment Model

- **Blue/green** or **rolling** deploys for the web process (stateless).
- **Worker** drains current jobs before shutdown (graceful stop).
- **Scheduler** is single-leader (only one instance runs cron triggers).
- **Database** connections via a pooler (PgBouncer or platform-managed pooling) sized per environment.

## 5. Infrastructure

| Component | Provider (default) | Notes |
| --- | --- | --- |
| Web + Worker | Container platform (e.g., Fly.io, Railway, AWS ECS, GCP Cloud Run) | Horizontal scaling |
| PostgreSQL | Managed (e.g., Neon, Supabase, RDS) | Primary + read replica (later) |
| Object storage | Cloudflare R2 | S3-compatible; tenant-prefixed keys |
| CDN | Cloudflare | Static assets, public module media |
| AI (translation) | OpenAI | `OPENAI_API_KEY` |
| AI (fabrication) | Configurable | `FABRICATION_AI_PROVIDER`, `FABRICATION_AI_MODEL`, `FABRICATION_AI_API_KEY` |
| Speech (TTS) | Azure Speech | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` |
| Image API | Unsplash / Pexels | `IMAGE_API_PROVIDER`, `IMAGE_API_KEY` |

## 6. Secrets Management

- All required secrets listed in a startup validation module.
- Missing secret → process fails to start with a clear error naming the missing variable.
- Per-environment: `.env.local` for dev; managed secret store (e.g., Doppler, AWS Secrets Manager, Infisical) for staging/prod.
- Tenant-level integration secrets (SSO, API keys) stored encrypted in `integration_configs`.
- Rotation: session secrets and API keys support rotation without downtime (accept old + new during a grace window).

## 7. Observability

- **Structured JSON logs** with `request_id`, `tenant_id`, `actor_id`, `service`, `operation`, `latency_ms`.
- **Metrics:** RED (Rate/Errors/Duration) per service operation; per-tenant rate counters; worker queue depths.
- **Tracing:** distributed traces tagged with `tenant_id`.
- **Alerts:** error rate spike, P95 latency breach, worker queue backlog, credit balance depletion, cert expiry sweep failure.
- **Health endpoints:** `/healthz` (liveness), `/readyz` (readiness — DB connected, secrets loaded).

## 8. Backup & DR

- **Database:** daily logical backup (`pg_dump`) + WAL archiving for PITR. Stored in R2 under `ops/backups/`.
- **R2:** versioned/immutable keys for published content; point-in-time recovery via R2 versioning if enabled.
- **DR:** cross-region replica (when residency permits); restore drills quarterly.
- **RTO:** 4 hours; **RPO:** 1 hour (MVP defaults — tightened per customer contract).

## 9. Feature Flags (later)

For Wave 4+ features (fabrication, SSO, offline), use a lightweight feature flag system (per-tenant boolean in `tenant_settings`) to gate availability during rollout without code deploys.
