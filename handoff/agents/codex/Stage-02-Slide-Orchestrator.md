# Stage 02 — Slide Orchestrator

**Target agent:** GPT-5.5 / Codex  
**Stage scope:** Module Blueprint → Slide Blueprint generation → G2 human gate  
**Parallel counterpart:** `handoff/agents/gemini/Stage-02-Slide-Review-UI.md`  
**Status:** Ready for implementation  
**Version:** 1.0  
**Date:** 2026-06-13  

---

## 1. Purpose

Stage 02 consumes a completed Module Blueprint (produced by Stage 01) and generates a Slide Blueprint — a structured, AI-produced plan that defines the slide sequence, template selection, learning point allocation, content intent, scenario group assignment, image intent, icon intent, and assessment coverage for every slide in the module.

The Slide Blueprint is a planning artifact only. It does not contain rendered slide content, generated copy, actual images, or assessment questions. Those are produced in Stage 03. The author reviews and approves (or rejects) the Slide Blueprint at the G2 gate before content generation begins.

At the end of Stage 02, the system holds a persisted `SlideBlueprint` in `PENDING_REVIEW` status, with all slides structured and ready for the author to inspect, edit per-slide metadata, approve, or reject with feedback notes.

Stage 02 does not generate `content` field text for any template, does not retrieve or select images or icons, does not create assessment questions, and does not generate runtime rendering payloads. All of that is Stage 03.

---

## 2. Scope

**In scope:**

- Drizzle schema additions: `slide_blueprints` table, `SlideBlueprintStatus` enum values.
- `SlideOrchestratorService` — new service implementing:
  - Slide Blueprint initiation from a Module Blueprint ID.
  - AI-driven slide sequencing, template selection, and planning via Vertex AI.
  - G2 approval: marks blueprint `APPROVED`, publishes `slide.blueprint.approved` event.
  - G2 rejection: records rejection notes, transitions back to `GENERATING`, re-enqueues AI call with rejection context appended.
- `SlideBlueprintsRepository` — all database access for `slide_blueprints`. Service never accesses DB directly.
- New routes added to `backend/src/server.ts` (following the existing regex-route pattern at lines 268–290):
  - `POST /v1/slide-orchestrator/blueprints` — initiate slide orchestration from a module blueprint.
  - `GET /v1/slide-orchestrator/blueprints/:id` — poll status and retrieve slide blueprint with slides.
  - `POST /v1/slide-orchestrator/blueprints/:id/approve` — G2 approval with optional per-slide edits.
  - `POST /v1/slide-orchestrator/blueprints/:id/reject` — G2 rejection with re-roll.
- AI system prompt assembly: template catalog summary + Scenario Library + SlideRuntimeContract validation rules + output schema.
- Slide Blueprint JSON schema validation on AI response before any DB write.
- Background generation worker (async, outside HTTP request cycle).

**Out of scope:**

- Slide content text generation — Stage 03.
- Image and media retrieval or selection — Stage 03.
- Assessment question generation — Stage 03+.
- Runtime payload compilation — Stage 03.
- Any frontend components or React files — see `handoff/agents/gemini/Stage-02-Slide-Review-UI.md`.
- Modifications to the module orchestrator, module blueprints repository, or any Stage 01 file.

---

## 3. Architecture References

Read all of these before writing any code:

| Document | What to extract |
|---|---|
| `Architecture/SlideRuntimeContract.md` | All sections — definitive slide JSON contract; field definitions, character limits, template compatibility table, validation rules, ImageIntent and IconIntent shapes, AssessmentCoverage shape |
| `Architecture/Slides.md` | §3 Scenario Library (nine scenario groups and their supported scenario types), §4 Learning Templates T1–T6 layout constraints, §5 Interaction Templates IT1–IT4 constraints |
| `Architecture/Interactions/IT1_Selection.md` | IT1 content field rules |
| `Architecture/Interactions/IT2_Matching.md` | IT2 content field rules |
| `Architecture/Interactions/IT3_Ordering.md` | IT3 content field rules |
| `Architecture/Interactions/IT4_ScenarioDecision.md` | IT4 content field rules |
| `handoff/11-ai-agent-handoff/coding_standards.md` | All — mandatory compliance |
| `handoff/11-ai-agent-handoff/architecture_context.md` | Service boundary rules, tenancy patterns |
| `handoff/11-ai-agent-handoff/development_rules.md` | Business rule IDs |
| `backend/src/services/moduleOrchestratorService.ts` | Stage 01 implementation pattern — mirror service structure, Zod validation approach, system prompt builder, user prompt builder |
| `backend/src/repositories/moduleBlueprintsRepository.ts` | Repository pattern — mirror exactly: every operation takes `tenantId` first, returns typed results |
| `backend/src/db/schema.ts` | Existing schema — add to it; do not modify existing tables |
| `backend/src/services/ai/vertexAIService.ts` | The AI provider to use — read its public interface before calling |
| `backend/src/server.ts` | Routing pattern — add new regex route block matching the pattern at lines 268–290 |

---

## 4. Inputs

### 4.1 API Request (from UI)

`POST /v1/slide-orchestrator/blueprints` receives:

```json
{
  "moduleBlueprintId": "bp_9kx2mN3pQw"
}
```

Field rules:
- `moduleBlueprintId`: required. Must reference an existing `module_blueprints` row owned by the calling tenant. If not found or owned by a different tenant, return 404.

### 4.2 Tenant Context (from middleware)

Every request carries a resolved `tenantId` from the existing session/auth middleware. The service reads it from request context — do not accept `tenantId` from the request body.

### 4.3 Module Blueprint (loaded from DB)

The service loads the full Module Blueprint from `module_blueprints` where `id = moduleBlueprintId AND tenant_id = tenantId`. The `blueprintJson` column contains the `ModuleBlueprint` object. Parse it with `JSON.parse`. The TypeScript shape matches `ModuleBlueprint` as defined in `moduleOrchestratorService.ts`.

The service reads the following from the blueprint to build the AI prompt:
- `moduleName` — used as module title context
- `moduleSummary` — module-level scope context for the AI
- `topics[]` — each topic becomes a slide group; the AI plans slides per topic
- `mandatoryCoverage[]` — coverage requirements the slide plan must address
- `context` (industry, jurisdiction, targetAudience, complexityLevel, trainingObjective) — informs tone and depth
- `organizationRequirements.terminologyGuidance[]` — informs slide titles and learning point language

### 4.4 Environment Configuration

| Variable | Purpose |
|---|---|
| `VERTEX_AI_PROJECT` | GCP project ID (existing, used by `vertexAIService.ts`) |
| `VERTEX_AI_LOCATION` | GCP region (existing) |
| `VERTEX_AI_MODEL` | Model identifier (existing) |

No new environment variables are needed. The existing `vertexAIService.ts` already reads these. Do not add new provider env vars.

---

## 5. Outputs

### 5.1 Database Writes

**`slide_blueprints` table** (new):

| Column | Type | Notes |
|---|---|---|
| `id` | text | Primary key. Use `createId()` from `backend/src/utils/id.ts`. |
| `tenant_id` | text | Not null. Every query must filter by this. |
| `module_blueprint_id` | text | Not null. References `module_blueprints.id`. |
| `created_by_user_id` | text | Nullable. The user who triggered generation. |
| `status` | text | See §5.3 status values. Not null. |
| `slides_json` | text | JSON-serialized array of `SlideBlueprintItem[]`. Null until generation completes. |
| `rejection_notes` | text | Nullable. Set on rejection; included in re-roll prompt. |
| `ai_provider` | text | Not null. Name of AI provider used. |
| `ai_model` | text | Not null. Model ID used. |
| `generation_count` | integer | Not null, default 1. Increments on each re-roll. Max 5. |
| `created_at` | text | Not null. ISO 8601 timestamp. |
| `updated_at` | text | Not null. ISO 8601 timestamp. Updated on every status change. |

Add to `backend/src/db/schema.ts` alongside the `moduleBlueprints` table. Follow the same `pgTable` pattern, same index conventions.

### 5.2 API Responses

**`POST /v1/slide-orchestrator/blueprints`** — 202 Accepted:

```json
{
  "slideBlueprintId": "sb_7fH2kL9mXp",
  "moduleBlueprintId": "bp_9kx2mN3pQw",
  "status": "GENERATING"
}
```

**`GET /v1/slide-orchestrator/blueprints/:id`** — 200 OK:

When `status` is `GENERATING` or `FAILED`:
```json
{
  "slideBlueprintId": "sb_7fH2kL9mXp",
  "moduleBlueprintId": "bp_9kx2mN3pQw",
  "status": "GENERATING",
  "totalSlideCount": null,
  "slides": null,
  "generationCount": 1,
  "createdAt": "2026-06-13T10:20:00Z",
  "updatedAt": "2026-06-13T10:20:01Z"
}
```

When `status` is `PENDING_REVIEW`:
```json
{
  "slideBlueprintId": "sb_7fH2kL9mXp",
  "moduleBlueprintId": "bp_9kx2mN3pQw",
  "status": "PENDING_REVIEW",
  "totalSlideCount": 12,
  "slides": [
    {
      "slideId": "slide-safety-basics-001",
      "moduleId": "topic-safety-basics",
      "topicId": "topic-safety-basics",
      "slideSequence": 1,
      "slideType": "learning",
      "templateId": "T1",
      "title": "Stop Work Authority",
      "learningPoint": "Every worker may pause a task when a serious risk is observed.",
      "learningImportance": "critical",
      "contentIntent": "Introduce stop work authority as a simple, memorable rule with visual reinforcement.",
      "content": {},
      "imageIntent": [
        {
          "binding": "PH_MEDIA",
          "required": true,
          "keywords": ["pause work", "workplace safety", "hazard control"],
          "description": "A clean workplace scene showing a worker calmly pausing an unsafe task.",
          "style": "professional training illustration",
          "orientation": "landscape"
        }
      ],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Stop work authority",
          "importance": "critical",
          "coverageReason": "Learners must know they can pause unsafe work before continuing."
        }
      ],
      "scenarioGroup": "Information",
      "interactionGoal": null
    }
  ],
  "generationCount": 1,
  "createdAt": "2026-06-13T10:20:00Z",
  "updatedAt": "2026-06-13T10:20:45Z"
}
```

**`POST /v1/slide-orchestrator/blueprints/:id/approve`** — 200 OK:

Request body (optional per-slide edits):
```json
{
  "edits": [
    {
      "slideId": "slide-safety-basics-001",
      "title": "Stop Work Authority",
      "learningPoint": "Any worker may stop an unsafe task immediately.",
      "contentIntent": "Introduce stop work authority as a core safety rule.",
      "learningImportance": "critical"
    }
  ]
}
```

Response:
```json
{
  "slideBlueprintId": "sb_7fH2kL9mXp",
  "status": "APPROVED"
}
```

**`POST /v1/slide-orchestrator/blueprints/:id/reject`** — 200 OK:

Request body:
```json
{
  "rejectionNotes": "There are too many T1 slides. Vary the templates more. Add a T4 process slide for the reporting workflow."
}
```

Response:
```json
{
  "slideBlueprintId": "sb_7fH2kL9mXp",
  "status": "GENERATING",
  "generationCount": 2
}
```

### 5.3 Status Values

```
GENERATING         — AI generation in progress
PENDING_REVIEW     — Generation complete; awaiting author review
APPROVED           — Author approved; triggers Stage 03
REJECTED           — Author rejected; re-roll in progress (transitions immediately to GENERATING)
FAILED             — Unrecoverable AI failure after max retries
```

Valid transitions:

```
(new) → GENERATING
GENERATING → PENDING_REVIEW
GENERATING → FAILED
PENDING_REVIEW → APPROVED     (publishes slide.blueprint.approved event)
PENDING_REVIEW → REJECTED     (records notes, immediately transitions → GENERATING, re-enqueues)
```

### 5.4 Event Published

`slide.blueprint.approved` published when the author approves. Payload:

```json
{
  "eventType": "slide.blueprint.approved",
  "tenantId": "tenant_xyz",
  "slideBlueprintId": "sb_7fH2kL9mXp",
  "moduleBlueprintId": "bp_9kx2mN3pQw",
  "totalSlideCount": 12,
  "approvedAt": "2026-06-13T10:35:00Z"
}
```

This event has no consumer in Stage 02. The consumer is implemented in Stage 03.

---

## 6. JSON Contracts

### 6.1 SlideBlueprintItem Schema

Each element in `slides_json` must conform to this shape. The `content` field is always an empty object `{}` at blueprint stage — it is never populated by the Slide Orchestrator.

```typescript
type SlideType = "learning" | "interaction";
type LearningTemplateId = "T1" | "T2" | "T3" | "T4" | "T5" | "T6";
type InteractionTemplateId = "IT1" | "IT2" | "IT3" | "IT4";
type TemplateId = LearningTemplateId | InteractionTemplateId;
type Importance = "critical" | "high" | "medium" | "low";
type ScenarioGroup =
  | "Information"
  | "Explanation"
  | "Process"
  | "Visual"
  | "Application"
  | "Behaviour"
  | "Reinforcement"
  | "Interaction"
  | "Assessment";

interface ImageIntent {
  binding?: string;
  required: boolean;
  keywords: string[];       // min 1, max 12; each keyword max 50 chars
  description: string;      // max 280 chars
  style: string;            // max 80 chars
  orientation: "landscape" | "portrait" | "square" | "wide" | "any";
}

interface IconIntent {
  binding?: string;
  keywords: string[];       // min 1, max 8; each keyword max 40 chars
  category:
    | "conceptual" | "safety" | "process" | "compliance" | "action"
    | "navigation" | "status" | "industry" | "object";
  style: "outline" | "filled" | "duotone" | "line" | "solid";
}

interface AssessmentCoverage {
  topic: string;            // max 100 chars
  importance: Importance;
  coverageReason: string;   // max 240 chars
}

interface SlideBlueprintItem {
  slideId: string;          // kebab-case, max 100 chars, stable once assigned
  moduleId: string;         // = topicId; maps to the parent topic
  topicId: string;          // explicit reference to module blueprint topic
  slideSequence: number;    // 1-based within the topic
  slideType: SlideType;
  templateId: TemplateId;   // must be compatible with slideType
  title: string;            // max 80 chars
  learningPoint: string;    // max 240 chars
  learningImportance: Importance;
  contentIntent: string;    // max 320 chars
  content: Record<string, never>;  // always {}
  imageIntent: ImageIntent[];
  iconIntent: IconIntent[];
  assessmentCoverage: AssessmentCoverage[];
  scenarioGroup: ScenarioGroup;
  interactionGoal: string | null; // populated only for interaction slides (slideType: "interaction")
}
```

### 6.2 AI Output Schema (for prompt enforcement)

The AI must return a JSON object (not an array) matching this shape. The `slides` array is extracted from it.

```json
{
  "type": "object",
  "required": ["slides"],
  "properties": {
    "slides": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": [
          "slideId", "moduleId", "topicId", "slideSequence",
          "slideType", "templateId", "title", "learningPoint",
          "learningImportance", "contentIntent", "content",
          "imageIntent", "iconIntent", "assessmentCoverage",
          "scenarioGroup", "interactionGoal"
        ],
        "properties": {
          "slideId":            { "type": "string", "maxLength": 100 },
          "moduleId":           { "type": "string", "maxLength": 100 },
          "topicId":            { "type": "string", "maxLength": 100 },
          "slideSequence":      { "type": "integer", "minimum": 1 },
          "slideType":          { "enum": ["learning", "interaction"] },
          "templateId":         { "enum": ["T1","T2","T3","T4","T5","T6","IT1","IT2","IT3","IT4"] },
          "title":              { "type": "string", "maxLength": 80 },
          "learningPoint":      { "type": "string", "maxLength": 240 },
          "learningImportance": { "enum": ["critical","high","medium","low"] },
          "contentIntent":      { "type": "string", "maxLength": 320 },
          "content":            { "type": "object" },
          "imageIntent":        { "type": "array" },
          "iconIntent":         { "type": "array" },
          "assessmentCoverage": { "type": "array" },
          "scenarioGroup": {
            "enum": [
              "Information","Explanation","Process","Visual",
              "Application","Behaviour","Reinforcement","Interaction","Assessment"
            ]
          },
          "interactionGoal":    { "type": ["string", "null"] }
        }
      }
    }
  }
}
```

### 6.3 AI System Prompt Structure

The system prompt is assembled once per service startup and cached. It contains, in this order:

1. **Role definition:** "You are the EuclidPro Stage 02 Slide Orchestrator. Your job is to plan — not generate — the slide structure for a training module."

2. **Core rules (must be explicit):**
   - One slide = one primary learning point.
   - Do not write slide content (body text, options, steps, items, quote, context, etc.). The `content` field must always be `{}`.
   - Do not select actual images. Describe intent only in `imageIntent`.
   - Do not write assessment questions. Populate `assessmentCoverage` with topics and reasons only.
   - Template `slideType` compatibility must be respected: learning slides use T1–T6 only; interaction slides use IT1–IT4 only.
   - Every topic from the module blueprint must have at least one slide.
   - Interaction slides (IT1–IT4) must be distributed throughout the sequence — do not cluster them all at the end.
   - Critical and high priority topics receive more slides than medium or low priority topics.
   - Plain text only inside all string fields. No markdown, no HTML.

3. **Template catalog summary** — inline description of all 10 templates:

   | Template | Type | When to use | Constraints |
   |---|---|---|---|
   | T1 Single Focus | learning | One dominant concept, reminder, definition, warning | title ≤80; body ≤350; requires imageIntent with PH_MEDIA binding |
   | T2 List | learning | Grouped facts, rules, equally weighted items | items: min 2, max 5; itemTitle ≤50; itemBody ≤150 |
   | T3 Comparison | learning | Two concepts, behaviors, categories compared side-by-side | left/right headers ≤40; bodies ≤250 |
   | T4 Process | learning | Sequential procedures, workflows, chronological actions | steps: min 3, max 6; stepLabel ≤10; stepTitle ≤50; stepBody ≤200 |
   | T5 Visual Focus | learning | Diagrams, photographs, maps, visual identification | requires imageIntent with PH_MEDIA binding; sidebarBody ≤400 |
   | T6 Application | learning | Case studies, applied examples, lessons learned, situation analysis | quote ≤200; context ≤300; commentary ≤300 |
   | IT1 Selection | interaction | Multiple choice, multi-select, true/false knowledge check | options: min 2, max 5; question ≤150 |
   | IT2 Matching | interaction | Term-definition pairing, category-example association | pairs: min 2, max 4; keyText ≤80; valueText ≤120 |
   | IT3 Ordering | interaction | Sequence sorting, priority ordering, procedure checks | items: min 3, max 6; question ≤150 |
   | IT4 Scenario Decision | interaction | Situational judgment, branching decision checks | choices: min 2, max 3; context ≤400; choiceText ≤120 |

4. **Scenario Library groups:** List all nine scenario groups from `Architecture/Slides.md §3` with their supported scenario types. Each slide must be assigned to exactly one group.

5. **Output schema** — the JSON schema from §6.2 above. Strict JSON only. No markdown, no explanatory text.

6. **ImageIntent rules:**
   - T1 requires one `imageIntent` entry with `binding: "PH_MEDIA"`, `required: true`.
   - T5 requires one `imageIntent` entry with `binding: "PH_MEDIA"`, `required: true`.
   - T3 may include optional `PH_LEFT_MEDIA` and `PH_RIGHT_MEDIA` entries.
   - All other templates: `imageIntent` may be an empty array.
   - `keywords` min 1, max 12; each max 50 chars. `description` max 280 chars. `style` max 80 chars.

7. **AssessmentCoverage rules:**
   - Critical or high `learningImportance` slides must include at least one `assessmentCoverage` entry.
   - Never include full assessment questions or correct answers in `assessmentCoverage`.

### 6.4 AI User Prompt Structure

Assembled fresh per generation request. Contains (in this order):

1. The `ModuleBlueprint` JSON (topics, context, mandatoryCoverage, organizationRequirements, moduleBoundary).
2. Per-topic slide count guidance: `estimatedMinutes ÷ 3` rounded up = recommended slide count for that topic (minimum 2).
3. If this is a re-roll: the previous rejection notes, prefixed with: "The author reviewed the previous slide plan and provided this feedback:"
4. Instruction: "Generate a slide plan for this module. Return strict JSON matching the schema. Every topic must have slides. `content` must always be `{}`."

---

## 7. Files to Create or Modify

### Create

```
backend/src/services/slideOrchestratorService.ts
backend/src/repositories/slideBlueprintsRepository.ts
backend/drizzle/migrations/{timestamp}_slide_blueprints.sql
```

### Modify

```
backend/src/db/schema.ts
  — Add: slideBlueprints table definition
  — Add: SlideBlueprintStatus enum values as string literals
  — Do not touch: any existing table

backend/src/server.ts
  — Add: regex route block for /v1/slide-orchestrator/blueprints
  — Follow the exact pattern of the moduleBlueprint route block at lines 268–290
  — Do not restructure or reorder existing route blocks
```

### Do Not Touch

```
backend/src/services/moduleOrchestratorService.ts  — Stage 01. Read-only.
backend/src/repositories/moduleBlueprintsRepository.ts  — Stage 01. Read-only.
backend/src/services/ai/vertexAIService.ts  — Existing. Call it; do not modify.
frontend/src/template-system/  — All files. Locked. Do not modify.
```

---

## 8. Service Design

### 8.1 SlideOrchestratorService Operations

```
initiateSlideBlueprint({
  tenantId: string,
  userId: string | null,
  moduleBlueprintId: string
}): Promise<{ slideBlueprintId: string, status: string }>
  — Validates moduleBlueprintId exists and belongs to tenantId (404 if not).
  — Creates slide_blueprints row with status GENERATING.
  — Enqueues background generation job (passes slideBlueprintId).
  — Returns { slideBlueprintId, status: "GENERATING" }.

getSlideBlueprintDetail({
  tenantId: string,
  slideBlueprintId: string
}): Promise<SlideBlueprintDetail>
  — Fetches slide_blueprints row where id = slideBlueprintId AND tenant_id = tenantId.
  — Returns 404 if not found.
  — Returns composed response per §5.2.
  — When status is not PENDING_REVIEW, slides field is null and totalSlideCount is null.

approveSlideBlueprint({
  tenantId: string,
  slideBlueprintId: string,
  edits?: SlideBlueprintEdit[]
}): Promise<void>
  — Validates status === PENDING_REVIEW; throws 409 if not.
  — Applies edits if provided:
    For each edit, find the matching slide by slideId in slides_json.
    Update only: title, learningPoint, contentIntent, learningImportance.
    Reject edits that change slideType, templateId, scenarioGroup, or topicId.
  — Transitions status → APPROVED.
  — Publishes slide.blueprint.approved event.

rejectSlideBlueprint({
  tenantId: string,
  slideBlueprintId: string,
  rejectionNotes: string
}): Promise<{ slideBlueprintId: string, generationCount: number }>
  — Validates status === PENDING_REVIEW; throws 409 if not.
  — Validates generationCount < 5; throws 422 if at max re-rolls (return error: "Maximum re-roll limit reached").
  — Stores rejectionNotes in the row.
  — Increments generationCount.
  — Transitions status → GENERATING.
  — Enqueues re-generation job.
  — Returns { slideBlueprintId, generationCount }.
```

### 8.2 Background Worker: Slide Generation

Runs outside the HTTP request cycle. Must tolerate long AI calls without timing out.

```
Worker: generateSlideBlueprint(slideBlueprintId: string): Promise<void>
  1. Load slide_blueprints row; verify status is GENERATING.
  2. Load the parent module blueprint via moduleBlueprintId.
  3. Build system prompt (cached at service startup — one assembly per process).
  4. Build user prompt (module blueprint JSON + per-topic guidance + optional rejection notes).
  5. Call vertexAIService with system prompt and user prompt.
  6. Parse AI response as JSON.
  7. Validate against §6.2 JSON schema.
     — If invalid: retry with explicit schema reminder appended to user prompt (max 3 attempts).
     — If 3 attempts all fail: update status → FAILED, log error detail.
  8. Validate per-slide rules:
     — slideType/templateId compatibility (learning ↔ T1–T6; interaction ↔ IT1–IT4).
     — All topicIds in slides reference actual topicIds from the parent module blueprint.
     — Reject if any slide has non-empty content field.
  9. On success:
     — Serialize slides array as JSON.
     — Update slides_json, totalSlideCount, status → PENDING_REVIEW, updated_at.
```

### 8.3 SlideBlueprintsRepository

All DB access goes through this repository. Service never imports the Drizzle client directly.

Key operations:

```typescript
insertSlideBlueprint(tenantId: string, data: InsertSlideBlueprintData): Promise<SlideBlueprint>

getSlideBlueprintById(tenantId: string, id: string): Promise<SlideBlueprint | null>

updateSlideBlueprintStatus(tenantId: string, id: string, status: string): Promise<void>

updateSlideBlueprintSlides(
  tenantId: string,
  id: string,
  slidesJson: string,
  totalSlideCount: number
): Promise<void>

updateSlideBlueprintRejection(
  tenantId: string,
  id: string,
  rejectionNotes: string,
  generationCount: number
): Promise<void>

listSlideBlueprintsByModuleBlueprint(
  tenantId: string,
  moduleBlueprintId: string
): Promise<SlideBlueprint[]>
```

Every operation includes `tenantId` as a WHERE condition on every query. Never expose a method that queries without `tenantId`.

---

## 9. Constraints

**Tenant scope:** Every repository call must include `tenantId`. Every route handler must resolve `tenantId` from session context, not from the request body. A slide blueprint must be verified to belong to the calling tenant before any read or mutation.

**Content prohibition:** The AI prompt must explicitly instruct the model that `content` must always be `{}`. The post-generation validator must reject any AI response where any slide has a non-empty `content` field. Treat a non-empty `content` as a schema violation and trigger the retry.

**Template compatibility:** `slideType: "learning"` is only valid with templateIds `T1–T6`. `slideType: "interaction"` is only valid with `IT1–IT4`. Any mismatch must be caught by the validator before the DB write.

**Re-roll limit:** Maximum 5 generation attempts per slide blueprint. On the fifth failure, return a 422 with error `MAX_REROLL_LIMIT_REACHED`. Do not allow further re-rolls.

**Idempotency:** Calling approve on an already-approved blueprint must return 409. Calling reject on a GENERATING or APPROVED blueprint must return 409.

**No module blueprint mutation:** The slide orchestrator never writes to or modifies `module_blueprints`. It reads only.

**AI response parsing:** Parse and validate before any DB write. A schema violation triggers the retry path. A successful parse that still contains `content` with non-empty fields also triggers the retry path.

**Plain text only:** Slide `title`, `learningPoint`, `contentIntent`, `imageIntent.description`, `assessmentCoverage.topic`, `assessmentCoverage.coverageReason` must contain no HTML tags or markdown syntax. Strip or reject if present.

**Slide ID stability:** Once a `slideId` is assigned and persisted, it must not change across edits or re-rolls. Re-rolls generate new slideIds because they are new AI generations. Within an approved blueprint, IDs become stable references for Stage 03.

---

## 10. Success Criteria

The Stage 02 backend is complete when all of the following are true:

1. `POST /v1/slide-orchestrator/blueprints` with a valid `moduleBlueprintId` returns 202 with a `slideBlueprintId` and status `GENERATING`, and a `slide_blueprints` row is immediately persisted.
2. `GET /v1/slide-orchestrator/blueprints/:id` returns `status: "GENERATING"` with `slides: null` while generation is in progress.
3. After the background worker completes successfully, `GET /v1/slide-orchestrator/blueprints/:id` returns `status: "PENDING_REVIEW"` with a populated `slides` array.
4. Every slide in the returned array has a valid `templateId` compatible with its `slideType`. No slide has a non-empty `content` field.
5. Every `topicId` in the returned slides matches a `topicId` that exists in the parent `module_blueprints.blueprintJson`.
6. `POST /v1/slide-orchestrator/blueprints/:id/approve` transitions status to `APPROVED` and publishes `slide.blueprint.approved` event with `slideBlueprintId`, `moduleBlueprintId`, and `totalSlideCount`.
7. `POST /v1/slide-orchestrator/blueprints/:id/approve` with edit overrides applies only the permitted fields (title, learningPoint, contentIntent, learningImportance) and persists the updated slides_json.
8. `POST /v1/slide-orchestrator/blueprints/:id/reject` transitions status to `GENERATING`, increments `generationCount`, stores `rejectionNotes`, and re-enqueues generation.
9. After a re-roll, the re-generated slide plan incorporates the rejection notes context.
10. Calling approve or reject on a blueprint that does not belong to the calling tenant's scope returns 404.
11. Calling approve on an already-approved blueprint returns 409.
12. A simulated AI malformed JSON response triggers the retry mechanism (up to 3 attempts) and, after all retries fail, marks status `FAILED`.
13. A generation attempt with `generationCount >= 5` returns 422 with `MAX_REROLL_LIMIT_REACHED`.
14. All `slide_blueprints` reads and writes include the `tenant_id` filter. A query missing `tenant_id` must not exist in the repository.

---

## Appendix A: API Contract Summary (for Gemini agent)

The Gemini agent stubs all HTTP calls using the shapes below.

| Method | Path | Success response |
|---|---|---|
| `POST` | `/v1/slide-orchestrator/blueprints` | `202 { slideBlueprintId, moduleBlueprintId, status: "GENERATING" }` |
| `GET` | `/v1/slide-orchestrator/blueprints/:id` | `200 { slideBlueprintId, moduleBlueprintId, status, totalSlideCount, slides, generationCount, createdAt, updatedAt }` |
| `POST` | `/v1/slide-orchestrator/blueprints/:id/approve` | `200 { slideBlueprintId, status: "APPROVED" }` |
| `POST` | `/v1/slide-orchestrator/blueprints/:id/reject` | `200 { slideBlueprintId, status: "GENERATING", generationCount }` |

Status codes the UI must handle:
- `404` — module blueprint not found or not owned by tenant.
- `409` — action not valid for current status (e.g., approving an already-approved blueprint).
- `422` — max re-roll limit reached.
- `500` — generation failed (map to `status: "FAILED"` in UI).

Polling interval: every 3 seconds on `GET`. Stop polling when status reaches `PENDING_REVIEW`, `APPROVED`, or `FAILED`.
