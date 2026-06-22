# Content Fabrication Pipeline — Euclid Pro

> **Phase:** 8 (addendum) — Application Architecture
> **Source:** Stakeholder-provided pipeline architecture (2026-06-05), adapted for Euclid Pro's multi-tenant, compliance-aware, module-versioned data model.
> **Affects:** `Service_Architecture.md` (new service), `api_catalog.json` (new operations), `../07-data-modeling/database_schema.json` (new tables), `Integration_Specification.md` (AI model provider).
> **Position in product:** This is the **AI Create** capability within M6 (Content Authoring) — previously flagged as "later/COULD" in `../04-gap-analysis/Feature_Prioritization.md`. With this spec, it is now architecturally defined and ready for Wave 4 build.

---

## 1. Pipeline Overview

A 7-stage fabrication pipeline that uses AI for **creative and analytical** work (curriculum design, content writing, template selection) and **deterministic code** for mechanical work (document parsing, image fetching, JSON assembly, slide compilation). AI is never used where code is reliable and cheaper.

```
Stage 1        Stage 2          Stage 3           Stage 4         Stage 5        Stage 6       Stage 7
INTAKE    →    CURRICULUM   →   CONTENT       →   ASSET       →   COMPILE   →   EDIT      →   PUBLISH
& EXTRACT      ARCHITECT        STRATEGIST         SOURCING        SLIDES         REVIEW
(non-AI)       (AI Call #1)     (AI Call #2,       (non-AI)        (deterministic  (human)       (existing
                                 parallel)                          + opt AI QC)                  publish flow)

Human Gates:     [G1] Approve Curriculum     [G2] Approve Slide Content     [G3] Publish (existing)
```

**Core principle:** AI generates *content decisions*; code assembles the final object. This eliminates rendering bugs, keeps costs low, and makes every intermediate state human-editable as plain JSON.

---

## 2. Integration With Euclid Pro Architecture

### 2.1 Tenant scoping
Every fabrication request belongs to a tenant. The pipeline reads the tenant's compliance framework (M4) to inject relevant regulations and competency mappings. Template and animation catalogs are platform-level (shared) with optional tenant overrides.

### 2.2 Module/version model
The pipeline's output is a **`ModuleVersion(DRAFT)`** using the existing content schema. Stage 5 produces a draft; Stage 6 is the existing module editor; Stage 7 is the existing publish flow (password verification, readiness check, immutable published version). No parallel content model is needed.

### 2.3 AI model provider
The pipeline uses a configurable AI model provider (env vars: `FABRICATION_AI_PROVIDER`, `FABRICATION_AI_MODEL`, `FABRICATION_AI_API_KEY`). The architecture is provider-agnostic — Kimi K2.5, OpenAI, Claude, Gemini, or any compatible API. The system prompt caching strategy adapts to the provider's capabilities.

### 2.4 Existing services reused
- **StorageService** — asset upload/retrieval (Stage 4 images, Stage 1 document uploads).
- **TranslationProvider** — post-fabrication translation (existing OpenAI integration).
- **SpeechProvider** — post-fabrication narration (existing Azure Speech integration).
- **ComplianceEngineService** — reads tenant's competencies/regulations to inform curriculum (Stage 2).
- **ContentRepositoryService** — stores the resulting `ModuleVersion`.
- **AuthoringService** — Stage 6 editing, Stage 7 publish.

### 2.5 Event integration
- `fabrication.curriculum.approved` → triggers Stage 3.
- `fabrication.content.approved` → triggers Stage 4 + Stage 5.
- `fabrication.draft.ready` → notifies the author that editing can begin (Stage 6).
- The existing `module.published` event fires at Stage 7 as usual.

---

## 3. The 7 Stages

### Stage 1: Intake & Knowledge Extraction (non-AI)

**Trigger:** Author clicks "AI Create" in the Authoring Studio and fills an intake form.

**Inputs:**
- Module title / topic.
- Target competencies (from tenant's compliance framework — auto-suggested).
- Jurisdiction / regulatory context (tenant-level default, overridable).
- Industry context (tenant-level default, overridable).
- Org-specific requirements (free text: "include CEO message", "mention whistleblower hotline").
- Reference documents (PDF/DOCX/PPTX uploaded via StorageService).
- Estimated duration (or "auto").
- Logo (tenant branding from `TenantSetting`, or custom upload).

**Processing (all deterministic):**
1. **Document Parser** — extracts text from uploads using server-side parsers (`pypdf`, `mammoth`, or equivalent). For large documents (>50 pages), chunk into semantic sections.
2. **Vector Embedding** — embeds chunks into a lightweight vector index (per-request, ephemeral — not a permanent vector DB) for retrieval in Stages 2/3.
3. **Input Sanitizer** — normalizes jurisdiction, industry, and regulatory tags into a structured `FabricationRequest` object.
4. **Compliance Context Loader** — reads the tenant's active `CompetencyFrameworkVersion` to extract mapped competencies, certification rules, and regulation references relevant to the selected topic.

**Output:** `FabricationRequest` JSON stored in `fabrication_requests` table.

```json
{
  "requestId": "fab_req_abc123",
  "tenantId": "tenant_xyz",
  "title": "Workplace Harassment Prevention",
  "targetCompetencyIds": ["comp_01", "comp_02"],
  "jurisdiction": "US-CA",
  "industry": "healthcare",
  "orgRequirements": ["include CEO message", "mention whistleblower hotline"],
  "logoUrl": "https://r2.../tenant_xyz/branding/logo.png",
  "documentChunkCount": 12,
  "complianceContext": {
    "regulations": ["California FEHA", "SB 1343"],
    "certificationRules": ["cert_rule_05"],
    "requiredDurationMinutes": 120
  },
  "estimatedDuration": 30,
  "status": "INTAKE_COMPLETE"
}
```

### Stage 2: Curriculum Architect (AI Call #1)

**Goal:** Generate the master curriculum with microlearning sub-modules.

**AI prompt strategy:**
- **System prompt (cached):** Template catalog (all 20 templates as JSON), animation library, output schema, curriculum design rules.
- **User prompt (fresh per request):** `FabricationRequest` + top-N relevant document chunks + regulatory context from the tenant's compliance framework.

**Rules enforced in the prompt:**
- Each sub-module: 3–7 minutes (microlearning).
- Each sub-module: 3–5 slides max.
- Jurisdiction-specific regulations must be referenced where applicable.
- Assessment section with configurable question count and pass threshold.
- Output strict JSON matching the `CurriculumOutline` schema.

**Output:** `CurriculumOutline` JSON stored in `fabrication_stages`.

**Human Gate [G1]:** Author sees the curriculum outline in a review UI:
- Drag-to-reorder sub-modules.
- Edit objectives, titles, durations.
- Add/remove sub-modules.
- Approve or reject (reject → re-roll with modified instructions).

**No slide generation happens until G1 is approved.**

### Stage 3: Content Strategist (AI Call #2 — parallel per sub-module)

**Goal:** Convert each approved sub-module into slide-by-slide content outlines.

**Parallelization:** Each sub-module is an independent AI call (3–5 slides each). Run all sub-modules in parallel via the worker pool.

**Per-slide output includes:**
- `templateId` (selected from the catalog by the AI).
- `animationId` (selected from the library — never raw CSS).
- Title, body, bullets.
- `imageQuery` (5–8 word search query for stock photo API).
- Speaker notes.
- Duration estimate.
- Compliance flags (regulation references).
- For assessment slides: question, options, correct answer, explanation.

**Output:** `SlideOutline[]` per sub-module, stored in `fabrication_stages`.

**Human Gate [G2]:** Author sees a **text-only wireframe preview** (no images yet). They can:
- Edit text inline.
- Swap templates via dropdown.
- Change animations.
- Reject individual slides for re-generation.
- **Approval triggers asset sourcing (Stage 4).**

### Stage 4: Asset Sourcing (non-AI service)

**Goal:** Fetch images and inject branding. Entirely deterministic.

**Process:**
1. Image API service receives `imageQuery` from each slide.
2. Calls the configured image provider (Unsplash, Pexels, or tenant DAM).
3. Returns best-match URL + metadata; uploads to R2 under the module's asset path.
4. **Fallback:** no match → placeholder color block or icon; flagged for author to replace in Stage 6.
5. **Logo injection:** applies tenant logo per template's `brandLayer` rules.

**Output:** Enriched slide JSON with `imageUrl`, `imageAlt`, and `logoPosition` populated.

### Stage 5: Slide Compiler (deterministic + optional AI QC)

**Sub-step A — Deterministic Assembly (no AI):**
Takes slide content (Stage 3) + template structure + image URL (Stage 4) + animation config + branding rules → produces a `ModuleVersion(DRAFT)` with full content JSON matching Euclid Pro's canonical content schema.

This draft is stored via `AuthoringService.createDraft()` — from this point forward, it's a normal module version in the existing system.

**Sub-step B — AI QC Review (optional, Call #3):**
For compliance-critical training, send the compiled deck to the AI for a consistency and regulatory check:
- Regulatory accuracy for the jurisdiction.
- Terminology consistency across slides.
- Logical flow.
- Animation appropriateness.
- Output: QC report with slide IDs and suggested fixes.

**Cost optimization:** skip QC for drafts; run only before publish on compliance-flagged modules.

### Stage 6: Visual Editor (existing module editor)

This IS the existing Authoring Studio editor. The fabricated draft appears as a normal `ModuleVersion(DRAFT)` — the author can:
- Reorder slides, edit text, swap templates/images/animations.
- Run translation generation (existing TranslationProvider).
- Run narration generation (existing SpeechProvider).
- Preview in the mobile simulator.

**Partial re-generation:** if the author changes text significantly, they can trigger a re-run of Stage 3 for just that sub-module, keeping the rest of the deck intact.

### Stage 7: Publish (existing publish flow)

The existing `AuthoringService.publishDraft()` flow: password verification → readiness check → create immutable published version → notify learners. No changes needed — the fabrication pipeline feeds into the same publish path as manually authored modules.

---

## 4. Template & Animation Catalogs

### 4.1 Template Catalog (platform-level, seed data)

15 training templates + 5 assessment templates. Each is a semantic object:

```json
{
  "templateId": "legal_definition_hero",
  "category": "training",
  "name": "Legal Definition Hero",
  "layoutType": "title_left_image_right",
  "contentTypes": ["definition", "legal_text", "regulation"],
  "maxBullets": 4,
  "supportsImage": true,
  "imageAspectRatio": "16:9",
  "textConstraints": {
    "titleMaxChars": 60,
    "bodyMaxChars": 400,
    "bulletMaxChars": 80
  },
  "defaultAnimation": "fade_in",
  "brandLayer": {
    "logoPosition": "top_right",
    "logoMaxHeight": 60
  },
  "assessmentType": null,
  "responsiveRules": {
    "mobile": "stack_vertical",
    "tablet": "side_by_side_compact"
  }
}
```

**Training templates (15):** title hero, legal definition hero, scenario split, process steps, key takeaway, comparison two-column, timeline, statistics highlight, checklist, do-dont, warning/caution, video embed, image gallery, quote/testimony, summary recap.

**Assessment templates (5):** multiple choice (single answer), multiple choice (multi-answer), true/false, sequence ordering (maps to existing sequence-sorter), scenario decision (maps to existing split-second).

### 4.2 Animation Library (platform-level, seed data)

| ID | Effect | Duration | Best for |
| --- | --- | --- | --- |
| `fade_in` | Opacity 0→1 | 0.5s | Title slides, definitions |
| `slide_left` | TranslateX + fade | 0.6s | Process steps, timelines |
| `highlight_reveal` | Text color wipe | 1.0s | Key takeaways, warnings |
| `scenario_fade` | Blur→clear | 0.8s | Case studies, scenarios |
| `quiz_pop` | Scale bounce | 0.3s each | Assessment options |
| `morph_transition` | Shape tween | 1.2s | Diagrams, flows |

The AI selects by ID only. The renderer maps IDs to actual CSS/animation code. AI never writes raw CSS/animation — this eliminates rendering bugs.

### 4.3 Extensibility
- Platform Admin can add templates and animations via a management UI (later).
- Tenants can request custom templates (provisioned by Platform Admin).
- The catalog is versioned; fabrication requests pin the catalog version used.

---

## 5. AI Prompt Strategy

### 5.1 What to cache (system prompts)
1. Full template catalog JSON (~15K tokens).
2. Animation library.
3. Jurisdiction cheat sheet (compressed regulation summaries).
4. Output JSON schemas.
5. Content design rules (microlearning best practices, text constraints).

### 5.2 What to send fresh (user prompts)
1. The `FabricationRequest` object.
2. Top-N relevant document chunks (from vector embedding).
3. Tenant-specific compliance context (from `ComplianceEngineService`).
4. Org requirements.

### 5.3 Multi-pass rationale
- **Pass 1 (Curriculum):** ~800 input + ~1,200 output tokens. Cheap, fast.
- **Pass 2 (Slides per sub-module):** ~1,500 input + ~2,000 output tokens, parallelized. Each call is small, debuggable, and independently retryable.
- **One giant call would:** increase JSON syntax error rate, lose human gate granularity, cost more when the user rejects the curriculum.

### 5.4 Model configuration
- `FABRICATION_AI_PROVIDER`: API base URL (e.g., `https://api.moonshot.cn/v1`, `https://api.openai.com/v1`, etc.).
- `FABRICATION_AI_MODEL`: model identifier.
- `FABRICATION_AI_API_KEY`: required at startup.
- `FABRICATION_AI_TEMPERATURE`: 0.7 for creative passes, 0.0 for QC review.
- Provider-agnostic: uses OpenAI-compatible chat completions API format.

---

## 6. Pipeline State Machine

Each `FabricationRequest` progresses through states:

```
INTAKE_COMPLETE → CURRICULUM_GENERATING → CURRICULUM_REVIEW (G1)
                                           ├→ CURRICULUM_APPROVED → CONTENT_GENERATING (parallel)
                                           └→ CURRICULUM_REJECTED → CURRICULUM_GENERATING (re-roll)
CONTENT_GENERATING → CONTENT_REVIEW (G2)
                      ├→ CONTENT_APPROVED → ASSET_SOURCING → COMPILING → DRAFT_READY
                      └→ CONTENT_REJECTED (partial) → CONTENT_GENERATING (affected sub-modules only)
DRAFT_READY → EDITING (Stage 6, existing editor) → PUBLISH (Stage 7, existing flow)
```

State transitions are recorded in `fabrication_stages` with timestamps, actor, and the full JSON output of each stage for auditability and re-roll.

---

## 7. Error Handling

| Failure | Mitigation |
| --- | --- |
| AI outputs malformed JSON | Retry with `temperature=0` and stricter schema enforcement. 3 failures → escalate to author with error details. |
| Image API returns no results | Fallback to colored placeholder + icon. Flagged in Stage 6 for author replacement. |
| Regulatory content seems hallucinated | `complianceFlags` array cross-checked against tenant's framework in Stage 5B QC. Unmatched flags are surfaced as warnings. |
| Author rejects entire curriculum | Version the JSON. Keep rejected versions for audit. Allow one-click re-roll with modified instructions (previous instructions + rejection notes). |
| AI provider outage | 3 retries with exponential backoff. If all fail, queue the job, mark status `WAITING_FOR_PROVIDER`, and notify the author. |
| Partial sub-module failure | Other sub-modules proceed; failed one retries independently. Author sees partial results with failed sections flagged. |

---

## 8. Credit System Integration

Every AI-consuming stage in the pipeline is credit-gated per `BR-CR-1..7`:

### 8.1 Pre-operation flow (every AI stage)
1. `CreditService.estimateCost()` calculates the total credits for the upcoming stage based on `credit_pricing`.
2. The UI shows: "This will use **X credits** (current balance: Y). Proceed?"
3. Trainer confirms → `CreditService.reserve(amount)` places a soft hold.
4. Stage runs → on success: `CreditService.commit(reservationId)` deducts; on failure: `CreditService.release(reservationId)` restores.

### 8.2 Per-stage credit operations
| Stage | Credit operation | Unit |
| --- | --- | --- |
| Stage 2 (Curriculum) | `FABRICATION_CURRICULUM` | 1 per request |
| Stage 3 (Slides) | `FABRICATION_SLIDES_PER_SUBMODULE` | × number of sub-modules |
| Stage 5B (QC Review) | `FABRICATION_QC_REVIEW` | 1 per deck (optional) |
| Translation | `TRANSLATION_PER_LANGUAGE` | × number of languages selected |
| Narration | `NARRATION_PER_LANGUAGE` | × number of languages selected |

### 8.3 Credit display in the UI
- **Intake form (Stage 1):** after the trainer fills the form, before submitting, show an estimated total credit cost breakdown: "Curriculum design: X · Content for ~N sub-modules: Y · Total estimate: Z credits."
- **G1 approval:** if the trainer edited the curriculum (added/removed sub-modules), recalculate and show the updated Stage 3 cost before proceeding.
- **G2 approval:** show Stage 4/5 cost (minimal — mostly deterministic) and any QC review cost.
- **Translation/narration panel:** show per-language credit cost and total for selected languages before generating.

### 8.4 Insufficient credits
If balance < estimated cost, the operation is blocked. The UI shows: "Insufficient credits (need X, have Y). Contact your administrator to request a top-up." The trainer cannot proceed until credits are available.

---

## 9. Cost Projection

Using a K2.5-class model with automatic prompt caching:

| Stage | Calls per training | Avg input tokens | Cached tokens | Output tokens | Est. cost |
| --- | --- | --- | --- | --- | --- |
| Stage 2 (Curriculum) | 1 | 2,500 | 15,000 | 1,500 | ~$0.006 |
| Stage 3 (Slides, parallel) | 5 sub-modules | 7,500 total | 75,000 total | 10,000 total | ~$0.035 |
| Stage 5B (QC, 30% of decks) | 0.3 | 8,000 | 15,000 | 1,500 | ~$0.006 |
| **Total** | | | | | **~$0.047** |

At 1,000 trainings/month: ~$47. At 10,000/month: ~$470. Plus image API costs (varies by provider).

---

## 10. Mapping to Existing Euclid Pro Entities

| Pipeline concept | Euclid Pro entity/service |
| --- | --- |
| Fabrication request | New: `fabrication_requests` table |
| Pipeline stage output | New: `fabrication_stages` table |
| Template catalog | New: `template_catalog` table (platform-level) |
| Animation library | New: `animation_library` table (platform-level) |
| Generated curriculum JSON | Stored in `fabrication_stages` |
| Generated slide content JSON | Stored in `fabrication_stages` |
| Final compiled module | Existing: `ModuleVersion(DRAFT)` via `AuthoringService` |
| Image assets | Existing: `ModuleAsset` via `StorageService` |
| Translations | Existing: `TranslationProvider` (post-fabrication) |
| Narration | Existing: `SpeechProvider` (post-fabrication) |
| Publish | Existing: `AuthoringService.publishDraft()` |
| Compliance context | Existing: `ComplianceEngineService.getFramework()` |
| Human gate approvals | UI events → status transitions in `fabrication_requests` |

---

## 11. Assessment Template Mapping to Existing Element Types

The 5 assessment templates map directly to Euclid Pro's existing interactive element types:

| Fabrication template | Euclid Pro element type | Notes |
| --- | --- | --- |
| `assessment_mcq_single` | `quiz` | Single correct answer |
| `assessment_mcq_multi` | `quiz` (multi-select variant) | Multiple correct answers |
| `assessment_true_false` | `quiz` (2-option variant) | True/False |
| `assessment_sequence` | `sequence-sorter` | Existing drag-to-order |
| `assessment_scenario` | `split-second` | Existing scenario decision |

This means the AI can generate content for all existing interactive types. No new element types are needed for fabrication.
