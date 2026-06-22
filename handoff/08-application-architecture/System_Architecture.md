# System Architecture — Euclid Pro

> **Phase:** 8 — Application Architecture
> **Companions:** `Service_Architecture.md` (logical services), `api_catalog.json` (operations), `Integration_Specification.md` (external systems).
> **Inherits:** confirmed decisions (multi-tenant SaaS · vendor-provisioned compliance · role model · mobile-first), the Phase 7 data model, and the boundary guidance from `../06-information-architecture/Module_Relationships.md §6`.

---

## 1. Architectural Style

**Modular monolith with explicit service boundaries, an event-driven seam, and a thin public-API surface (later).**

Why a monolith and not microservices for MVP:

- The domain is cohesive (training/competency/compliance); cross-service transactions would be many.
- The platform team is small; ops cost of microservices outweighs benefits at MVP scale.
- A well-bounded monolith with an outbox is straightforward to decompose later if a single service grows hot.

The architecture replaces ProDriver's UI-imports-ORM pattern with **UI → API → Service → Repository → DB/Storage**.

## 2. Runtime Topology

```
                                  ┌────────────────────────────────────────────┐
   Browser (Admin / Studio /      │                Edge / CDN                  │
   Manager / Platform Console) ─► │  (static assets, image, geo headers)       │
                                  └─────────────────────┬──────────────────────┘
                                                        │
   Mobile-first Learner (web,     ┌─────────────────────▼──────────────────────┐
   later native + offline) ────►  │            Next.js Web Application          │
                                  │  • App Router pages/layouts                  │
                                  │  • Server actions = thin HTTP/RPC layer      │
                                  │  • Tenant context middleware                 │
                                  │  • Access-control middleware                 │
                                  └──┬────────────────────────────────────┬─────┘
                                     │                                    │
                                     ▼                                    ▼
                          ┌────────────────────┐                ┌──────────────────┐
                          │   Service Layer    │                │   Storage Layer  │
                          │ (Phase 8.2 services)│◄──reads/writes─┤  PostgreSQL      │
                          │                    │                │  (multi-tenant   │
                          └─┬───────────┬──────┘                │   shared schema) │
                            │           │                       └──────────────────┘
                            │           │
                            │           └──► Transactional Outbox ──► Background Workers
                            │                                          • Compliance eval
                            │                                          • Cert expiry sweep
                            │                                          • Audio / translation jobs
                            │                                          • Recurring assignment
                            │                                          • Notification dispatch
                            │                                          • Audit replay (rare)
                            ▼
                  ┌────────────────────┐    ┌──────────────────┐    ┌─────────────────┐
                  │ Object Storage     │    │  AI: Translation │    │ Speech: TTS     │
                  │ (R2 / S3-compat)   │    │  (OpenAI)        │    │ (Azure Speech)  │
                  └────────────────────┘    └──────────────────┘    └─────────────────┘

                                            (Future)  SSO IdP · BI sink · Email/SMS/Push · Public API
```

## 3. Process Boundaries

| Process | Responsibility | Scale unit |
| --- | --- | --- |
| **Web app** | Serves all role workspaces; hosts the service layer in-process for MVP. | Horizontal (stateless) |
| **Worker pool** | Consumes `outbox_events`; runs compliance evaluation, cert sweep, audio/translation jobs, recurring assignment, notification dispatch. | Horizontal (idempotent jobs) |
| **Scheduler** | Cron-style triggers (daily expiry sweep, periodic compliance re-evaluation, retention pruning). | Single-leader |
| **DB** | PostgreSQL primary (+ read replica later). | Vertical first, then read replicas |
| **Object storage** | R2/S3 for module content snapshots, media, audio, translations, imports, exports, backups. | Managed |

For MVP, web and worker can run as the same image with different entrypoints; split when scale demands.

## 4. Cross-Cutting Middleware (every request)

Order matters — earlier middleware short-circuits later ones.

1. **Request ID / structured logging** — every log line carries `request_id`, `tenant_id`, `actor_id`.
2. **Auth resolution** — validates session token; populates `actor` (User or PlatformUser).
3. **Tenant context** — resolves tenant from identity (subdomain claim, JWT claim, or path for Platform Console).
4. **Access control** — checks role capabilities for the requested operation (uniform across all surfaces, fixing the documented ProDriver gap).
5. **Idempotency key** — accepted for mutating operations to make retries safe.
6. **Rate limiting** — per-tenant + per-actor budgets; tighter on AI/export endpoints.
7. **Schema validation** — request body validated against the operation's input schema.
8. **Tenant-scoped repository** — every read/write applies the resolved `tenant_id`; cross-tenant access requires an explicit PlatformAdmin capability and is audited.
9. **Audit hook** — security-relevant and data-changing operations write to `audit_logs` in the same transaction.

## 5. Data Plane

- **Primary store:** PostgreSQL (Phase 7 schema). All tenant-scoped queries include `tenant_id`; the repository layer refuses to build a query without one (compile-time helper + runtime assertion).
- **Optional Row-Level Security (defense in depth):** `current_setting('app.tenant_id')` set per session; Platform Admin uses a separate role that bypasses RLS.
- **Materialized read paths:**
  - `compliance_states` for the competency/training matrix.
  - Aggregation tables / materialized views for heavy report panels (e.g., monthly trend).
- **Hot append tables** (`player_events`, `audit_logs`) partitioned by month; older partitions detachable for retention.

## 6. Event-Driven Seam

The integration between modules with high coupling avoidance value uses the **transactional outbox** pattern:

```
Service writes domain change + outbox row in ONE transaction
                ↓
Worker polls outbox (or LISTEN/NOTIFY for low-latency)
                ↓
Dispatches to consumers (Compliance engine, Certificate scheduler,
                         Notification dispatcher, Audit replay, Reporting)
                ↓
Consumers are idempotent (event has unique id); retry on failure with backoff
                ↓
Outbox row marked processed; failures land in a dead-letter view
```

Why now: it solves the documented "auth/upload logic duplicated, business logic scattered" pain in ProDriver by centralizing fan-out, while leaving the write path simple.

## 7. Storage Plane

- Object storage layout per `../07-data-modeling/Database_Architecture.md §5` (tenant-prefixed, deterministic, versioned).
- Upload path: client → `POST /storage/presign` → presigned PUT to R2 → service registers the asset row.
- Reads served from a public domain for published content; signed URLs for in-tenant private content.

## 8. Identity & Sessions

- One session module (replaces ProDriver's duplicated JWT/AES helpers).
- Required secrets (`SESSION_SECRET`, `ENCRYPTION_KEY`) validated at startup; no fallbacks (NFR-SEC-1).
- Session cookies: httpOnly, sameSite=lax, secure in prod, fixed max-age; explicit logout invalidates server-side state and clears the cookie everywhere (`FR-AUTH-4`).
- Impersonation issues a separate, short-lived token; original identity restored on exit (`BR-ID-8`).

## 9. Configuration & Secrets

- All required secrets in a single config module with startup validation; missing values fail startup.
- Tenant-level config is data (Phase 7), not environment variables.
- No secret files in the source tree (NFR-SEC-4) — ProDriver's `reference_only/API_KEYS.txt` is gone.

## 10. Environments

| Env | Purpose | Notes |
| --- | --- | --- |
| local | Developer machines | Seed includes a demo tenant + minimal compliance baseline; no production secrets. |
| dev | Shared integration | Tracks `main`. |
| staging | Pre-production | Production-like data shapes; safe for tenant smoke tests. |
| prod | Customers | Per-tenant region (later); audit retention per policy. |

## 11. Observability

- **Logs:** structured JSON; mandatory fields `request_id`, `tenant_id`, `actor_id`, `service`, `operation`, `latency_ms`.
- **Metrics:** RED per service operation; per-tenant rate counters; queue depths for workers.
- **Tracing:** distributed traces across web → service → DB/external; spans tagged with `tenant_id`.
- **Audit:** the application's own audit trail; distinct from system logs.
- **Health/readiness:** `/healthz`, `/readyz` endpoints; readiness fails if required secrets missing or DB unreachable.

## 12. Reliability & Performance Targets (default; OR-8)

- Web request P95 < 500 ms; service-layer P95 < 300 ms; matrix queries < 1 s warm.
- DB connection pool sized per tenant load; long-running ops (translation/audio gen) always asynchronous via workers.
- Background jobs idempotent and retryable (exponential backoff + dead-letter).
- RTO 4 h / RPO 1 h at MVP; tightened later as customer contracts require.

## 13. Security Posture

- TLS in transit; AES at rest for PII columns and tenant secrets.
- Strict CORS per environment (no `*`).
- Uniform route protection across all surfaces (fixes ProDriver gap).
- Encrypted PII has a service-layer read path that **does** decrypt for authorized callers (fixes ProDriver bug).
- Append-only audit; cross-tenant actions always audited with tenant id captured.
- Build fails on type errors; no `ignoreBuildErrors`.

## 14. Deployment

- Containerized; the same image runs as `web` or `worker` based on entrypoint.
- Migrations gated in CI; staging migration must succeed before prod.
- Blue/green or rolling deploys; web is stateless.
- Zero secrets in images; secrets injected at runtime.

## 15. Change vs. ProDriver

| Area | ProDriver | Euclid Pro |
| --- | --- | --- |
| Backend style | Server actions importing ORM | Service layer between API and ORM |
| Auth | Duplicated `jwt.ts` + `security.ts` | Single session module, strict secrets |
| Protection | `/admin` only | Uniform |
| Tenancy | Single tenant | Shared schema + tenant key + RLS option |
| Event flow | Direct calls | Transactional outbox + workers |
| Storage keys | Mixed legacy/current | Deterministic tenant/module/version |
| Reporting PDF | Browser-side | Server-side worker |
| Build safety | `ignoreBuildErrors=true` | Off |
| Legacy code | `reference_only/` in source | Quarantined outside source |
