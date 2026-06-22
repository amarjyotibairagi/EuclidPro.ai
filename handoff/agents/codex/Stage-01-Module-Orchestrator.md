# Stage 01 — Module Orchestrator

**Target agent:** GPT-5.5 / Codex  
**Stage scope:** User Input → FabricationRequest creation → Curriculum generation → G1 human gate  
**Parallel counterpart:** `handoff/agents/gemini/Stage-01-Generation-UI.md`  
**Status:** Ready for implementation  
**Version:** 1.0  
**Date:** 2026-06-13  

---

## 1. Purpose

Stage 01 implements the backend of the MVP content generation pipeline from user submission through to a curriculum outline that can be reviewed and approved by the author.

The stage covers:

- Receiving and persisting the author's fabrication request (Stage 1 of the pipeline).
- Calling the AI to generate a curriculum outline (Stage 2).
- Storing the curriculum output.
- Exposing the curriculum for human review (G1 gate read endpoint).
- Accepting curriculum approval or rejection to advance or re-roll.

At the end of Stage 01, the system holds a persisted `FabricationRequest` in the `CURRICULUM_REVIEW` state, ready for the author to approve or reject in the UI.

Stage 01 does not implement slide generation (Stage 02), asset sourcing (Stage 03), or the compiler (Stage 03). It does not implement the UI. The UI is built by the Gemini agent in parallel.

---

## 2. Scope

**In scope:**

- Drizzle schema additions: `fabrication_requests` table, `fabrication_stages` table, supporting enums.
- `FabricationService` — new service implementing intake, curriculum generation, G1 approval, and G1 rejection.
- `FabricationProvider` — AI model wrapper (OpenAI-compatible API).
- Repository: `fabrication-repository.ts` for all database access to the fabrication tables.
- API routes:
  - `POST /api/v1/fabrication/requests` — submit intake form, begin pipeline.
  - `GET /api/v1/fabrication/requests/:requestId` — poll request status and retrieve curriculum.
  - `POST /api/v1/fabrication/requests/:requestId/curriculum/approve` — G1 approval.
  - `POST /api/v1/fabrication/requests/:requestId/curriculum/reject` — G1 rejection with re-roll.
- Credit estimation and reservation for Stage 2 (curriculum AI call).
- Event publication: `fabrication.curriculum.approved` via the existing `EventBus`.
- Error handling: AI malformed JSON retry, provider outage queue, partial failure states.

**Out of scope (handled in later stages):**

- Document parsing and vector embedding (Stage 1, non-AI). Deferred — intake form accepts text fields only in MVP.
- Parallel slide generation per sub-module (Stage 02 — `handoff/agents/codex/Stage-02-Slide-Generator.md`).
- Asset sourcing (Stage 03).
- Slide compilation (Stage 03).
- Translation and narration (post-fabrication, existing providers).
- The authoring studio editor (Stage 6 — existing `AuthoringService`).
- Frontend components — see `handoff/agents/gemini/Stage-01-Generation-UI.md`.

---

## 3. Architecture References

Read these before writing any code:

| Document | Section |
|---|---|
| `handoff/08-application-architecture/Content_Fabrication_Pipeline.md` | All sections — this is the canonical pipeline spec |
| `handoff/08-application-architecture/Service_Architecture.md` | §1 Service Inventory, §2 Service Boundaries, §3.6 AuthoringService, §3.14 FabricationService |
| `handoff/08-application-architecture/System_Architecture.md` | Request flow, middleware chain |
| `handoff/07-data-modeling/database_schema.json` | Existing schema — do not duplicate |
| `handoff/07-data-modeling/Database_Architecture.md` | §5 Storage key patterns |
| `handoff/11-ai-agent-handoff/coding_standards.md` | All — mandatory compliance |
| `handoff/11-ai-agent-handoff/architecture_context.md` | Service patterns, tenancy rules |
| `handoff/11-ai-agent-handoff/development_rules.md` | Business rule IDs (BR-CR-*) |
| `Architecture/SlideRuntimeContract.md` | §10 TypeScript Interface Starting Point — used by the AI system prompt |
| `src/template-system/registry/learning-templates.ts` | Template catalog — used verbatim in AI system prompt |
| `src/template-system/registry/interaction-templates.ts` | Template catalog — used verbatim in AI system prompt |

---

## 4. Inputs

### 4.1 Author-submitted intake form (from UI)

The `POST /api/v1/fabrication/requests` endpoint receives:

```json
{
  "title": "Workplace Harassment Prevention",
  "targetCompetencyIds": ["comp_01", "comp_02"],
  "jurisdiction": "US-CA",
  "industry": "healthcare",
  "orgRequirements": "Include CEO message. Reference the whistleblower hotline.",
  "estimatedDurationMinutes": 30
}
```

Field rules:
- `title`: required, 5–120 characters.
- `targetCompetencyIds`: required, min 1, max 10. Each ID must resolve to an active competency in the tenant's framework.
- `jurisdiction`: required. Must be a valid jurisdiction code from the tenant's compliance context.
- `industry`: required. Free string; used as context in the AI prompt.
- `orgRequirements`: optional. Max 800 characters. Plain text.
- `estimatedDurationMinutes`: optional. Integer. 10–180. If omitted, AI selects duration.

MVP excludes: document upload, logo override, custom template catalog selection.

### 4.2 Tenant context (from middleware)

Every request arrives with a resolved `tenantId` from the existing `TenantContextProvider` middleware. The service reads the tenant's active compliance framework via `ComplianceEngineService.getFramework({ tenantId })` to inject regulations and competency details into the AI prompt.

### 4.3 Environment configuration

- `FABRICATION_AI_PROVIDER` — API base URL (OpenAI-compatible endpoint).
- `FABRICATION_AI_MODEL` — model identifier string.
- `FABRICATION_AI_API_KEY` — secret key.
- `FABRICATION_AI_TEMPERATURE` — 0.7 for curriculum generation; 0.0 for QC.
- `FABRICATION_AI_TIMEOUT_MS` — request timeout. Default 60000.

### 4.4 Template catalog (system prompt input)

The full learning and interaction template registries are injected into the AI system prompt as a JSON catalog. Source:
- `src/template-system/registry/learning-templates.ts` — `getLearningTemplates()`
- `src/template-system/registry/interaction-templates.ts` — `getInteractionTemplates()`

The catalog must be serialized once at service startup and cached in memory. It does not change at runtime.

---

## 5. Outputs

### 5.1 Database writes

**`fabrication_requests` table** (new):

| Column | Type | Notes |
|---|---|---|
| `id` | cuid string | Primary key |
| `tenant_id` | cuid string | Not null. Foreign key → `tenants.id` |
| `created_by_user_id` | cuid string | Not null. Foreign key → `users.id` |
| `title` | varchar(120) | Not null |
| `target_competency_ids` | jsonb | Array of competency ID strings |
| `jurisdiction` | varchar(50) | Not null |
| `industry` | varchar(100) | Not null |
| `org_requirements` | text | Nullable |
| `estimated_duration_minutes` | integer | Nullable |
| `status` | enum | See §5.3 |
| `catalog_version_hash` | varchar(64) | SHA-256 of serialized template catalog at request time |
| `created_at` | timestamptz | Not null, server default |
| `updated_at` | timestamptz | Not null, server default |

**`fabrication_stages` table** (new):

| Column | Type | Notes |
|---|---|---|
| `id` | cuid string | Primary key |
| `request_id` | cuid string | Not null. Foreign key → `fabrication_requests.id` |
| `stage_number` | integer | Not null. 1–7 matching pipeline stage numbers |
| `stage_name` | varchar(50) | Not null. e.g. `INTAKE`, `CURRICULUM`, `CONTENT`, `ASSETS`, `COMPILE` |
| `actor` | varchar(50) | `system`, `ai`, or `user:{userId}` |
| `input_payload` | jsonb | Full input to this stage (for auditability and re-roll) |
| `output_payload` | jsonb | Full output from this stage |
| `status` | enum | `PENDING`, `RUNNING`, `COMPLETE`, `FAILED`, `SKIPPED` |
| `error_detail` | text | Nullable. Populated on `FAILED` |
| `created_at` | timestamptz | Not null |
| `completed_at` | timestamptz | Nullable |

### 5.2 API responses

**`POST /api/v1/fabrication/requests`** — 202 Accepted:

```json
{
  "requestId": "fab_req_abc123",
  "status": "CURRICULUM_GENERATING",
  "estimatedCreditCost": 8,
  "creditBalance": 240
}
```

**`GET /api/v1/fabrication/requests/:requestId`** — 200 OK:

```json
{
  "requestId": "fab_req_abc123",
  "title": "Workplace Harassment Prevention",
  "status": "CURRICULUM_REVIEW",
  "createdAt": "2026-06-13T10:00:00Z",
  "curriculum": {
    "curriculumId": "curr_xyz",
    "totalEstimatedMinutes": 28,
    "subModules": [
      {
        "subModuleId": "sm_001",
        "title": "Understanding Harassment",
        "learningObjective": "Identify what constitutes workplace harassment under California FEHA.",
        "estimatedMinutes": 7,
        "slideCount": 4,
        "regulationReferences": ["California FEHA", "SB 1343"]
      },
      {
        "subModuleId": "sm_002",
        "title": "Reporting and Response",
        "learningObjective": "Follow the correct reporting procedure when a concern is observed.",
        "estimatedMinutes": 6,
        "slideCount": 3,
        "regulationReferences": ["SB 1343"]
      }
    ]
  }
}
```

When `status` is not yet `CURRICULUM_REVIEW`, the `curriculum` field is `null`. The UI polls this endpoint.

**`POST /api/v1/fabrication/requests/:requestId/curriculum/approve`** — accepts optional edits:

Request body:
```json
{
  "subModules": [
    {
      "subModuleId": "sm_001",
      "title": "Understanding Harassment",
      "learningObjective": "Identify what constitutes workplace harassment under California FEHA.",
      "estimatedMinutes": 7
    }
  ]
}
```

Response — 200 OK:
```json
{
  "requestId": "fab_req_abc123",
  "status": "CONTENT_GENERATING"
}
```

Publishing `fabrication.curriculum.approved` event triggers Stage 02 (slide generation). That event handler is wired in Stage 02.

**`POST /api/v1/fabrication/requests/:requestId/curriculum/reject`** — re-roll:

Request body:
```json
{
  "rejectionNotes": "The sub-modules are too granular. Merge Understanding and Bystander topics."
}
```

Response — 200 OK:
```json
{
  "requestId": "fab_req_abc123",
  "status": "CURRICULUM_GENERATING",
  "estimatedCreditCost": 8
}
```

Re-roll creates a new `fabrication_stages` row for the re-attempted Stage 2, preserving the previous rejected output for audit. Credit is reserved again before the re-roll begins.

### 5.3 Request status enum

```
INTAKE_COMPLETE
CURRICULUM_GENERATING
CURRICULUM_REVIEW
CURRICULUM_APPROVED
CONTENT_GENERATING
CONTENT_REVIEW
CONTENT_APPROVED
ASSET_SOURCING
COMPILING
DRAFT_READY
FAILED
WAITING_FOR_PROVIDER
```

Only the following transitions are implemented in Stage 01:

```
(new) → CURRICULUM_GENERATING
CURRICULUM_GENERATING → CURRICULUM_REVIEW
CURRICULUM_REVIEW → CURRICULUM_GENERATING  (on reject)
CURRICULUM_REVIEW → CURRICULUM_APPROVED    (on approve → immediate transition before slide gen starts)
CURRICULUM_APPROVED → CONTENT_GENERATING   (published event triggers Stage 02)
CURRICULUM_GENERATING → FAILED             (unrecoverable AI failure after retries)
CURRICULUM_GENERATING → WAITING_FOR_PROVIDER (provider outage)
```

### 5.4 Events published

`fabrication.curriculum.approved` published to `EventBus` when the author approves the curriculum. Payload:

```json
{
  "eventId": "evt_abc",
  "eventType": "fabrication.curriculum.approved",
  "tenantId": "tenant_xyz",
  "requestId": "fab_req_abc123",
  "subModuleIds": ["sm_001", "sm_002"],
  "approvedAt": "2026-06-13T10:15:00Z"
}
```

This event has no consumer in Stage 01. The consumer is implemented in Stage 02.

---

## 6. JSON Contracts

### 6.1 FabricationRequest (internal)

The service's in-memory domain object. Maps directly to the `fabrication_requests` table:

```json
{
  "id": "fab_req_abc123",
  "tenantId": "tenant_xyz",
  "createdByUserId": "user_author_01",
  "title": "Workplace Harassment Prevention",
  "targetCompetencyIds": ["comp_01", "comp_02"],
  "jurisdiction": "US-CA",
  "industry": "healthcare",
  "orgRequirements": "Include CEO message. Reference the whistleblower hotline.",
  "estimatedDurationMinutes": 30,
  "status": "CURRICULUM_REVIEW",
  "catalogVersionHash": "sha256:a1b2c3...",
  "createdAt": "2026-06-13T10:00:00Z",
  "updatedAt": "2026-06-13T10:05:00Z"
}
```

### 6.2 CurriculumOutline (AI output, stored in fabrication_stages.output_payload)

```json
{
  "curriculumId": "curr_xyz",
  "totalEstimatedMinutes": 28,
  "subModules": [
    {
      "subModuleId": "sm_001",
      "title": "Understanding Harassment",
      "learningObjective": "Identify what constitutes workplace harassment under California FEHA.",
      "estimatedMinutes": 7,
      "slideCount": 4,
      "regulationReferences": ["California FEHA", "SB 1343"]
    },
    {
      "subModuleId": "sm_002",
      "title": "Reporting and Response",
      "learningObjective": "Follow the correct reporting procedure when a concern is observed.",
      "estimatedMinutes": 6,
      "slideCount": 3,
      "regulationReferences": ["SB 1343"]
    }
  ]
}
```

AI output must conform to this schema exactly. The JSON Schema used in the AI prompt for structured output enforcement:

```json
{
  "type": "object",
  "required": ["curriculumId", "totalEstimatedMinutes", "subModules"],
  "properties": {
    "curriculumId": { "type": "string" },
    "totalEstimatedMinutes": { "type": "integer", "minimum": 5, "maximum": 180 },
    "subModules": {
      "type": "array",
      "minItems": 1,
      "maxItems": 12,
      "items": {
        "type": "object",
        "required": ["subModuleId", "title", "learningObjective", "estimatedMinutes", "slideCount"],
        "properties": {
          "subModuleId": { "type": "string" },
          "title": { "type": "string", "maxLength": 100 },
          "learningObjective": { "type": "string", "maxLength": 300 },
          "estimatedMinutes": { "type": "integer", "minimum": 3, "maximum": 15 },
          "slideCount": { "type": "integer", "minimum": 2, "maximum": 5 },
          "regulationReferences": { "type": "array", "items": { "type": "string" } }
        }
      }
    }
  }
}
```

### 6.3 AI System Prompt structure (Stage 2)

The system prompt must be assembled once at service startup and cached. It contains (in this order):

1. Role definition: "You are a curriculum architect for workplace compliance training."
2. Full template catalog JSON (serialized from `getLearningTemplates()` + `getInteractionTemplates()`).
3. Design rules: each sub-module must be 3–7 minutes; 2–5 slides maximum; one primary learning point per slide; interaction slides must be included (IT1–IT4 are available); assessment section required.
4. Output schema (§6.2 above) — strict JSON only, no markdown, no explanatory text.
5. Character limit table from `Architecture/SlideRuntimeContract.md §8.4`.
6. Template compatibility table from `Architecture/SlideRuntimeContract.md §8.2`.

The user prompt (fresh per request) contains:

1. The `FabricationRequest` JSON (§6.1 without internal IDs).
2. The compliance context: regulations, competency names and descriptions from `ComplianceEngineService.getFramework()`.
3. Instruction to generate a curriculum outline matching the output schema.

### 6.4 Credit estimation

Before the AI call, the service calls `CreditService.estimateCost()` with operation `FABRICATION_CURRICULUM`. The response shape expected from the existing `CreditService`:

```json
{
  "operation": "FABRICATION_CURRICULUM",
  "estimatedCredits": 8,
  "currentBalance": 240,
  "sufficient": true
}
```

If `sufficient` is `false`, throw `InsufficientCreditsError` before any AI call is made. The API layer maps this to a 402 response.

---

## 7. Files to Create or Modify

### Create

```
src/services/fabrication-service.ts
src/repositories/fabrication-repository.ts
src/providers/fabrication-provider.ts
drizzle/migrations/{timestamp}_fabrication_tables.sql
app/api/v1/fabrication/requests/route.ts
app/api/v1/fabrication/requests/[requestId]/route.ts
app/api/v1/fabrication/requests/[requestId]/curriculum/approve/route.ts
app/api/v1/fabrication/requests/[requestId]/curriculum/reject/route.ts
```

### Modify

```
src/db/schema.ts
  — Add: fabrication_requests table definition
  — Add: fabrication_stages table definition
  — Add: FabricationStatus enum
  — Add: FabricationStageStatus enum
```

### Do not touch

```
src/template-system/               — All files. Read-only for this stage.
src/services/authoring-service.ts  — Existing. Not called until Stage 03.
src/services/credit-service.ts     — Existing. Call it; do not modify it.
src/services/compliance-engine-service.ts — Existing. Call it; do not modify it.
```

---

## 8. Service Design

### 8.1 FabricationService operations

```
createRequest({ tenantId, userId, input: IntakeFormInput }): Promise<FabricationRequest>
  — Validates input.
  — Resolves compliance context from ComplianceEngineService.
  — Estimates credits via CreditService; throws InsufficientCreditsError if insufficient.
  — Reserves credits (soft hold).
  — Persists FabricationRequest row (status: CURRICULUM_GENERATING).
  — Persists fabrication_stages row for Stage 2 (status: RUNNING).
  — Enqueues curriculum generation job (worker).
  — Returns { requestId, status, estimatedCreditCost, creditBalance }.

getRequest({ tenantId, requestId }): Promise<FabricationRequestDetail>
  — Fetches request row.
  — Fetches latest stage output for curriculum (stage_number: 2, status: COMPLETE).
  — Returns composed response (§5.2).

approveCurriculum({ tenantId, requestId, userId, edits?: SubModuleEdit[] }): Promise<void>
  — Validates ownership and status === CURRICULUM_REVIEW.
  — Applies edits if provided (updates output_payload of Stage 2 stage row).
  — Transitions status → CURRICULUM_APPROVED.
  — Commits credit reservation.
  — Publishes fabrication.curriculum.approved event.
  — Transitions status → CONTENT_GENERATING (immediately after event publish).

rejectCurriculum({ tenantId, requestId, userId, rejectionNotes: string }): Promise<void>
  — Validates ownership and status === CURRICULUM_REVIEW.
  — Releases current credit reservation.
  — Records rejection in current fabrication_stages row (status: FAILED, actor: user:{userId}).
  — Estimates credits for re-roll.
  — Reserves credits for re-roll.
  — Creates new fabrication_stages row for Stage 2 re-attempt (status: RUNNING).
  — Transitions request status → CURRICULUM_GENERATING.
  — Enqueues new curriculum generation job with rejection notes appended to user prompt.
```

### 8.2 Background worker: curriculum generation

This runs outside the HTTP request cycle. It must not time out on long AI calls.

```
Worker: generateCurriculum(requestId: string): Promise<void>
  1. Load FabricationRequest from DB.
  2. Load compliance context (ComplianceEngineService).
  3. Assemble system prompt (cached catalog + rules + schema).
  4. Assemble user prompt (request data + compliance context + optional rejection notes).
  5. Call FabricationProvider.generateCurriculum({ systemPrompt, userPrompt }).
  6. Validate AI response against CurriculumOutline JSON schema.
     — If invalid: retry with temperature=0 and explicit schema reminder (max 3 attempts).
     — If all retries fail: update stage status → FAILED, request status → FAILED, release credits.
  7. On success:
     — Write output to fabrication_stages row (status: COMPLETE).
     — Transition request status → CURRICULUM_REVIEW.
  8. Provider outage:
     — After 3 retries with exponential backoff: transition status → WAITING_FOR_PROVIDER.
     — Do not release credits (reservation held for retry).
     — Log error detail.
```

### 8.3 FabricationProvider

Thin wrapper around OpenAI-compatible API. Reads configuration from environment. Does not contain business logic.

```
FabricationProvider.generateCurriculum({
  systemPrompt: string,
  userPrompt: string,
  temperature?: number,
  timeoutMs?: number
}): Promise<string>
  — Returns raw AI text response.
  — Throws FabricationProviderError on non-2xx, timeout, or network failure.
  — Does not parse or validate the response — that is the service's responsibility.
```

### 8.4 Repository

All database access goes through `fabrication-repository.ts`. The service never imports the Drizzle client directly.

Key operations needed:
- `insertRequest`, `updateRequestStatus`, `getRequestById`
- `insertStage`, `updateStageStatus`, `updateStageOutput`, `getLatestStageByNumber`

Every operation takes `tenantId` as first argument and applies it as a WHERE condition.

---

## 9. Constraints

**BR-CR-1 / BR-CR-3:** Credits must be estimated and reserved before any AI operation begins. On failure, the reservation is released. On success, it is committed. Never deduct without a prior reservation.

**BR-CR-4:** If the author's credit balance is insufficient, block the operation with a 402 response. Never proceed with an AI call when credits are insufficient.

**Service boundary:** `FabricationService` does not call `AuthoringService`. No `ModuleVersion` is created in Stage 01. The first `ModuleVersion(DRAFT)` is created in Stage 03 (Slide Compiler).

**Tenant scope:** every repository call must include `tenantId`. The request status must be verified to belong to the calling tenant before any mutation.

**Idempotency:** the approval and rejection endpoints must be idempotent on repeated calls in the same state. A second approval call on an already-approved request must return 409.

**No direct template system access from API routes:** routes call services; services may read the template registry to build AI prompts, but routes must not import from `src/template-system/` directly.

**AI response parsing:** the AI response must be parsed and validated against the JSON schema (§6.2) before any write to the database. A schema violation triggers the retry logic, not a write.

**Audit:** every status transition must be written to `outbox_events` (for the event bus) AND to `audit_logs` in the same transaction.

**No HTML or markdown in AI-generated text fields:** `title` and `learningObjective` in the curriculum output must be plain text. Strip or reject responses containing HTML tags or markdown syntax.

---

## 10. Success Criteria

The Stage 01 backend is complete when all of the following are true:

1. `POST /api/v1/fabrication/requests` returns 202 with a `requestId` and reserves credits.
2. The `fabrication_requests` row is persisted immediately with status `CURRICULUM_GENERATING`.
3. `GET /api/v1/fabrication/requests/:requestId` returns status `CURRICULUM_REVIEW` and a valid `curriculum` payload after the AI call completes.
4. The `curriculum` payload matches the `CurriculumOutline` JSON schema (§6.2) exactly.
5. `POST /api/v1/fabrication/requests/:requestId/curriculum/approve` transitions the request to `CONTENT_GENERATING` and publishes `fabrication.curriculum.approved`.
6. `POST /api/v1/fabrication/requests/:requestId/curriculum/reject` transitions the request back to `CURRICULUM_GENERATING`, releases credits, and re-enqueues curriculum generation.
7. Calling approve or reject on a request that does not belong to the calling tenant's scope returns 403.
8. A simulated AI provider outage (3 retries exhausted) transitions the request to `WAITING_FOR_PROVIDER` and does not leak the credit reservation.
9. A simulated malformed AI JSON response triggers the retry mechanism (temperature=0 retry) and, after 3 failures, marks the request `FAILED` and releases credits.
10. All `fabrication_requests` and `fabrication_stages` writes include `tenant_id` and reject queries without it.

---

## Appendix A: API Contract Summary (for Gemini agent)

The Gemini agent stubs the following HTTP contracts for UI integration:

| Method | Path | Success response |
|---|---|---|
| `POST` | `/api/v1/fabrication/requests` | `202 { requestId, status, estimatedCreditCost, creditBalance }` |
| `GET` | `/api/v1/fabrication/requests/:requestId` | `200 { requestId, title, status, createdAt, curriculum \| null }` |
| `POST` | `/api/v1/fabrication/requests/:requestId/curriculum/approve` | `200 { requestId, status }` |
| `POST` | `/api/v1/fabrication/requests/:requestId/curriculum/reject` | `200 { requestId, status, estimatedCreditCost }` |

Status codes to handle in the UI:
- `402` — insufficient credits.
- `403` — unauthorized (wrong tenant or insufficient role).
- `409` — action not valid for current status (e.g., approving an already-approved request).
- `503` — provider unavailable (`WAITING_FOR_PROVIDER` state).
