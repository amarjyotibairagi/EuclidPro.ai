# Integration Specification — Euclid Pro

> **Phase:** 8 — Application Architecture
> **Companions:** `System_Architecture.md`, `Service_Architecture.md`, `api_catalog.json`.
> **Purpose:** Document every external system Euclid Pro depends on or exposes, the contracts, env vars, error/retry handling, and secret management — so AI agents and humans can wire integrations without inventing them.

---

## 1. Integration Inventory

| ID | Direction | Provider | Used by | MVP? |
| --- | --- | --- | --- | --- |
| INT-DB | outbound | PostgreSQL | All services via repository layer | ✅ |
| INT-OBJ | outbound | Cloudflare R2 (or any S3-compatible) | `StorageService` | ✅ |
| INT-OAI | outbound | OpenAI | `TranslationProvider` | ✅ |
| INT-SPEECH | outbound | Azure Speech | `SpeechProvider` | ✅ |
| INT-EMAIL | outbound | SMTP / SES / SendGrid (choose) | `NotificationService` channel | later (OR-5) |
| INT-SMS | outbound | Twilio (or regional) | `NotificationService` channel | later (OR-5) |
| INT-PUSH | outbound | APNs / FCM | `NotificationService` channel | later (OR-5) |
| INT-SSO | inbound | Tenant IdP (SAML 2.0 / OIDC) | `IdentityService` | later (M13) |
| INT-BI | outbound | Power BI / Tableau / S3 sink | `ReportingService` | later (M13) |
| INT-API | inbound | Tenant-side automation | `IntegrationService` + scoped operations | later (M13) |
| INT-IMPORT | inbound | SCORM / xAPI / external LMS | `AuthoringService` (later) | later (OR-7, pending) |

## 2. Contracts (by integration)

### 2.1 INT-DB — PostgreSQL
- **Connection:** `DATABASE_URL` (pool), `DIRECT_URL` (migrations). Required at startup.
- **Driver:** Drizzle ORM with the `postgres` driver; single database client path.
- **Tenant scope:** every query carries `tenant_id`; repository layer enforces. Optional Postgres RLS as defense-in-depth (`current_setting('app.tenant_id')`).
- **Migrations:** Drizzle Kit migrations are versioned, CI-gated; staging migration must succeed before prod.
- **Errors:** unique-violation → 409; FK violation → 422; serialization failures → automatic single retry, then surface.

### 2.2 INT-OBJ — Cloudflare R2 / S3
- **SDK:** `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` (carry-forward).
- **Env vars:** `R2_ENDPOINT`, `R2_ACCOUNT_ID`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_DOMAIN`. All required at startup.
- **Key layout:** per `../07-data-modeling/Database_Architecture.md §5` (tenant-prefixed, versioned). Service-layer constructs keys; clients never invent them.
- **Upload path:** `storage.presignUpload` → presigned PUT (TTL ≤15 min) → client uploads → service registers asset row.
- **CORS:** explicit per-environment origin list; **no `*`**.
- **Retention:** ARCHIVED versions remain readable; PUBLISHED overwrites forbidden by service guard + bucket lifecycle.
- **Error handling:** 5xx from R2 → retry (3x, exponential backoff, jitter); 4xx → surface with mapped problem-detail.

### 2.3 INT-OAI — OpenAI (translation)
- **SDK:** `openai`.
- **Env vars:** `OPENAI_API_KEY` (required), `OPENAI_MODEL` (required; **no fallback**, fixes ProDriver's `codex-5.3` hard-coded fallback).
- **Surface:** `TranslationProvider.translateModuleVersion({ moduleVersionId, languages[] })` → asynchronous via outbox; produces `Translation` rows / patches `ModuleVersion.content.translations`.
- **Prompt:** versioned and stored alongside code; the model name shown in UI must equal the configured `OPENAI_MODEL` (fixes the ProDriver "GPT4o-mini" label / `OPENAI_MODEL` mismatch).
- **Resilience:** per-request timeout 60s; 5 retries with exponential backoff on 429/5xx; per-tenant rate budget.
- **Cost guard:** per-tenant monthly cap configurable; over-cap requests deferred with a clear admin notification.
- **Failure semantics:** a failed language is recorded per-language (partial success); job retried independently.
- **PII:** module content can contain PII; redact known PII fields before sending; document the data-flow.

### 2.4 INT-SPEECH — Azure Speech (TTS)
- **SDK:** `microsoft-cognitiveservices-speech-sdk`.
- **Env vars:** `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`. Required.
- **Voice mapping:** language → voice; carry forward the 17-language mapping (English, Arabic, Hindi, Urdu, Malayalam, Tamil, Telugu, Kannada, Bengali, Pashto, Sinhala, Odia, Nepali, Filipino, Romanian, Chinese, Swahili) with explicit RTL flag for Arabic/Urdu/Pashto in audio metadata (display layer).
- **Surface:** `SpeechProvider.generateAudio({ moduleVersionId, languages[] })` via outbox; output uploaded to R2 under deterministic keys (`§5`).
- **Resilience:** retry on transient; circuit-break after N consecutive failures; partial language success allowed.

### 2.5 INT-EMAIL / INT-SMS / INT-PUSH (later)
- Channel adapters behind `NotificationService`; selected at runtime per tenant config.
- **Email** (SES/SendGrid/SMTP): provider-specific env vars per environment; templated bodies (subject, html, text); bounce/complaint webhook ingests update delivery status.
- **SMS** (Twilio or regional): required for some HSSE contexts; carrier sender ID configurable per tenant.
- **Push** (APNs/FCM): device tokens stored encrypted; topic-based broadcasts for role notifications.
- **Common:** per-channel rate limiting; per-tenant on/off and per-user opt-out; dead-letter queue.
- Pending confirmation (OR-5) — channel selection finalized before Wave 4.

### 2.6 INT-SSO — Tenant Identity Provider (later)
- **Protocols:** SAML 2.0 (SP-initiated) and/or OIDC (PKCE).
- **Per-tenant config:** stored encrypted in `integration_configs` (kind = `SSO`); IdP metadata URL or XML; attribute mapping for `employee_id`, `name`, `email`, optional `team`, `designation`.
- **JIT provisioning:** create `users` row with `LEARNER` role by default; rules per tenant can map IdP groups → roles.
- **Fallback login:** local password login remains available (configurable per tenant).
- **Audit:** every SSO assertion logged.

### 2.7 INT-BI — Reporting export (later)
- **Push mode:** scheduled export of read-only aggregates to S3 sink in CSV/Parquet; tenant credentials encrypted in config.
- **Pull mode:** scoped read-only API key with `reports:read` scope; consumer pulls.
- **Privacy:** tenant-scoped, no cross-tenant aggregation.

### 2.8 INT-API — Public API (later)
- **Auth:** API keys (`api_keys`) — bearer at request time; hashed at rest.
- **Scopes:** mirror role capabilities (`users:read|write`, `assignments:read|write`, `modules:read|write`, `reports:read`, `audit:read`).
- **Rate limits:** per-tenant + per-key budgets.
- **Webhooks:** signed payloads (HMAC-SHA256 with rotated secret); tenants subscribe per event type from `Service_Architecture.md §4`.

### 2.9 INT-IMPORT — External content import (later, OR-7 pending)
- **SCORM 1.2/2004 / xAPI:** ingest into a draft `ModuleVersion`; map quizzes/passing logic to the Euclid Pro schema; flag unmapped interactions for author review.
- **Generic doc conversion:** PPT/PDF/DOCX → first-draft module (AI prompt-to-course, Wave 4).

## 3. Secret Management

- All required secrets validated at startup; missing values fail the process (NFR-SEC-1).
- Secrets sourced from environment or a managed secret store (per environment).
- **No secrets in the repository.** ProDriver's `reference_only/API_KEYS.txt` does not exist in Euclid Pro.
- Tenant-level integration secrets stored encrypted in `integration_configs` (key material outside DB).

## 4. Retry, Idempotency, and Failure Semantics

- **All outbound calls** carry per-call timeouts, retries with exponential backoff + jitter, and a circuit breaker per provider.
- **All inbound calls** to mutating operations accept `Idempotency-Key`; the service layer dedupes for a configurable window.
- **Asynchronous jobs** (translation, narration, exports, recurring assignment, expiry sweep, notification dispatch) are idempotent on `event_id` and land in a dead-letter view on persistent failure for inspection.

## 5. Observability of Integrations

- Each provider call emits a span with: `provider`, `operation`, `status_code`, `latency_ms`, `attempt`, `tenant_id`.
- Per-provider RED metrics (rate / errors / duration) with alerting on error rate or latency budget breach.
- Per-tenant usage counters for AI and speech to enforce cost guards.

## 6. Migration From ProDriver Integrations

| ProDriver | Euclid Pro |
| --- | --- |
| `lib/r2.ts` direct R2 client | `StorageService` with deterministic keys, narrowed CORS, registered assets |
| `lib/openai.ts` with `codex-5.3` fallback | `TranslationProvider` with required `OPENAI_MODEL`, no fallback, accurate UI label |
| `microsoft-cognitiveservices-speech-sdk` calls in actions | `SpeechProvider` via outbox + workers |
| `/api/storage/sign` route | `storage.presignUpload` operation in `api_catalog.json` |
| Browser PDF (`html-to-image`, `jspdf`) | Server-side worker via `rep.exportPDF` |
| `lib/security.ts` + `lib/jwt.ts` duplication | Single session module |
| `lib/encryption.ts` + `lib/security.ts` AES duplication | Single `EncryptionService` |
| `reference_only/API_KEYS.txt` | Removed; secrets only in env / secret store |

## 7. Open Items

- **OR-5 channels** — finalize email/SMS/push providers before Wave 4 starts integration build.
- **OR-7 content import** — decide whether SCORM/xAPI is in scope; if yes, plan vs. AI-conversion path.
- **OR-8 residency** — affects which regions to deploy R2/AI/Speech endpoints in.
