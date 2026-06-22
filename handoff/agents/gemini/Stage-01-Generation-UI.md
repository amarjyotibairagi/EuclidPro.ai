# Stage 01 — Generation UI

**Target agent:** Gemini Flash / Cline  
**Stage scope:** Course generation page, User Input V2 form, generation progress UI, curriculum review and module preview  
**Parallel counterpart:** `handoff/agents/codex/Stage-01-Module-Orchestrator.md`  
**Status:** Ready for implementation  
**Version:** 1.0  
**Date:** 2026-06-13

---

## 1. Purpose

Stage 01 UI implements the author-facing generation flow from the moment a trainer clicks "AI Create" through to the curriculum review screen where they can inspect, edit, approve, or reject the AI-generated outline.

This is the primary authoring surface for the MVP content generation pipeline. Everything visible and interactive in this flow is owned by this stage. The backend that powers it is built by the Codex agent in parallel. This implementation uses stubs for all HTTP calls, wired against the documented API contract (§9).

---

## 2. Scope

**In scope:**

- **Course generation entry page** — the route and page layout that hosts the AI Create flow.
- **User Input V2 form** — the intake form the trainer fills before generation begins.
- **Credit estimation display** — show estimated credit cost before submission, as per the pipeline architecture.
- **Generation progress UI** — polling state, loading indicators, stage labels.
- **Curriculum review UI (G1 gate)** — display the AI-generated curriculum outline; allow title and learning objective edits; approve or reject.
- **Rejection feedback form** — freetext rejection notes before re-roll.
- **Module preview panel** — read-only display of curriculum sub-modules after approval.
- **Error states** — insufficient credits (402), provider unavailable (503), unrecoverable failure.
- **All stub integration** — all HTTP calls are stubbed with documented shapes (§9); no real API calls in this stage.

**Out of scope:**

- Backend service, API routes, database — see `handoff/agents/codex/Stage-01-Module-Orchestrator.md`.
- Slide content generation UI (G2 gate) — Stage 02 Gemini handoff.
- Asset preview, slide renderer, template viewer wiring — Stage 02 and Stage 03.
- Translation and narration UI — post-fabrication, existing panels.
- The existing Authoring Studio editor — already implemented; not touched in this stage.
- The existing `src/components/authoring/AiCreateScreen.tsx` — read this file before building; this stage replaces or extends it. Read it first. Do not delete it without confirming with the Coordinator.

---

## 3. Architecture References

Read these before writing any component:

| Document | What to extract |
|---|---|
| `handoff/11-ai-agent-handoff/coding_standards.md` | File naming, component naming, React patterns, TypeScript strict mode |
| `handoff/11-ai-agent-handoff/ui_guidelines.md` | Design system, spacing, component library, accessibility rules |
| `handoff/09-ux-design/Design_System.md` | Color tokens, typography, component variants |
| `handoff/09-ux-design/Accessibility_Guidelines.md` | ARIA, keyboard navigation, screen reader requirements |
| `handoff/08-application-architecture/Content_Fabrication_Pipeline.md` | §3 (Stage 1, 2), §6 (state machine), §8 (credit system) — understand the flow before building it |
| `handoff/05-product-definition/User_Journeys.md` | The trainer's journey through AI Create |
| `handoff/05-product-definition/Process_Flows.md` | P3 Authoring → Publish flow |
| `src/components/authoring/AiCreateScreen.tsx` | Current entry point — read before touching |
| `src/components/modules/ModulePreview.tsx` | Existing module preview patterns — reference for style consistency |
| `src/data/modules.ts` | Existing `Slide` and `TrainingModule` types — understand but do not import into new components |
| `handoff/agents/codex/Stage-01-Module-Orchestrator.md` §9 | API contract used for stubs |

---

## 4. Page and Route Structure

### 4.1 Route

Add one new route:

```
app/(studio)/generate/page.tsx
```

If an `(studio)` layout group does not yet exist, check `app/` for the existing studio layout group. The route must be protected by the existing auth middleware (the layout handles this — do not duplicate auth checks in the page component).

The page renders the full generation flow as a multi-step UI within a single route. It does not use separate routes per step.

### 4.2 Component tree

```
GeneratePage                          (app/(studio)/generate/page.tsx)
└── GenerationFlowShell               (src/components/studio/GenerationFlowShell.tsx)
    ├── GenerationStepIndicator       (src/components/studio/GenerationStepIndicator.tsx)
    ├── IntakeFormStep                (src/components/studio/IntakeFormStep.tsx)
    │   ├── CompetencySelector        (src/components/studio/CompetencySelector.tsx)
    │   └── CreditEstimatePanel       (src/components/studio/CreditEstimatePanel.tsx)
    ├── GeneratingStep                (src/components/studio/GeneratingStep.tsx)
    └── CurriculumReviewStep          (src/components/studio/CurriculumReviewStep.tsx)
        ├── SubModuleCard             (src/components/studio/SubModuleCard.tsx)
        ├── CurriculumRejectForm      (src/components/studio/CurriculumRejectForm.tsx)
        └── CurriculumApproveBar      (src/components/studio/CurriculumApproveBar.tsx)
```

All components are in `src/components/studio/`. Use `'use client'` only on interactive leaf components. `GeneratePage` is a server component. `GenerationFlowShell` is a client component — it owns all generation flow state.

---

## 5. User Input V2 Form (IntakeFormStep)

The intake form collects all data needed to create a `FabricationRequest`. It maps directly to the `POST /api/v1/fabrication/requests` payload.

### 5.1 Fields

| Field | UI element | Validation |
|---|---|---|
| Module title | Text input | Required. 5–120 characters. Show character count. |
| Target competencies | Multi-select dropdown (CompetencySelector) | Required. Min 1, max 10 selections. Options loaded from stub. |
| Jurisdiction | Single-select dropdown | Required. Options: a fixed list of jurisdiction codes. Use `handoff/11-ai-agent-handoff/development_rules.md` for the allowed set, or stub with a representative list. |
| Industry context | Text input | Required. Max 100 characters. |
| Estimated duration | Number input with radio toggle | Optional. "Auto" (no value) or 10–180 minutes in 5-minute increments. Default: Auto. |
| Org-specific requirements | Textarea | Optional. Max 800 characters. Show character count. |

Do not add: document upload, logo override, template selection, language selection. These are not in MVP scope.

### 5.2 CompetencySelector

Displays a searchable dropdown of the tenant's active competencies. In this stage, the component stubs the competency list using the shape:

```json
[
  { "id": "comp_01", "name": "Workplace Harassment Awareness", "level": "Foundation" },
  { "id": "comp_02", "name": "Reporting Obligations", "level": "Foundation" }
]
```

In production, this list comes from a future `GET /api/v1/competencies` endpoint. Stub it as a static import or local constant for now. The component must accept `onSelectionChange` and `selectedIds` as props.

### 5.3 Credit estimation panel

Below the form, before submission, show an estimated credit cost. This is calculated client-side using a stub function. The panel must display:

- "Curriculum design: X credits"
- "Content for ~N sub-modules: Y credits (estimated)"
- "Total estimate: Z credits"
- "Current balance: B credits"

If the estimated total exceeds the balance, disable the submit button and show: "Insufficient credits (need Z, have B). Contact your administrator to request a top-up."

For this stage, stub the balance as a constant (e.g., 240 credits) and calculate the estimate as `8 + (estimatedSubModules * 6)` where `estimatedSubModules` defaults to 4.

### 5.4 Submission

On submit, the form calls the stub for `POST /api/v1/fabrication/requests`. On 202, transition the UI to `GeneratingStep` and begin polling.

Client-side validation must run before submission. Do not submit if required fields are missing or limits are exceeded. Show inline field-level error messages.

---

## 6. Generation Progress UI (GeneratingStep)

After the intake form is submitted, the UI transitions to this step and begins polling `GET /api/v1/fabrication/requests/:requestId` every 3 seconds.

### 6.1 Visual requirements

- Show the module title the author submitted.
- Show a pipeline stage indicator: "Analyzing requirements → Designing curriculum → Ready for review"
- Animate the active stage with a subtle pulse. Completed stages show a checkmark.
- Show elapsed time (e.g., "Designing curriculum... 12s").
- Do not show a progress percentage — the backend cannot reliably report one.

### 6.2 Status transitions

| API `status` value | UI state shown |
|---|---|
| `CURRICULUM_GENERATING` | "Designing curriculum..." with pulse |
| `CURRICULUM_REVIEW` | Transition immediately to CurriculumReviewStep |
| `WAITING_FOR_PROVIDER` | "AI service temporarily unavailable. We'll retry automatically. You can leave this page and return." Stop polling. |
| `FAILED` | "Something went wrong. Your credits have been returned." Show retry button that returns to IntakeFormStep with form pre-populated. |

Polling stops when status reaches `CURRICULUM_REVIEW`, `FAILED`, or `WAITING_FOR_PROVIDER`.

The author must be able to leave this page and return — the `requestId` must be preserved in URL state (`/generate?requestId=fab_req_abc123`). On page load, if a `requestId` query parameter is present, skip the intake form and resume polling from that request.

---

## 7. Curriculum Review UI (CurriculumReviewStep)

This is the G1 human gate. The author reviews the AI-generated curriculum outline and either approves it or rejects it.

### 7.1 Layout

Two-panel layout on wide viewports; single column on mobile.

**Left panel (60%):** List of `SubModuleCard` components, one per sub-module.

**Right panel (40%):** `CurriculumApproveBar` pinned to the bottom, with summary totals above it.

Summary row (above approve bar):
- "N sub-modules"
- "~X minutes total"
- "Regulations referenced: FEHA, SB 1343"

### 7.2 SubModuleCard

Displays one sub-module from the curriculum outline. Must be editable.

Display:
- Sub-module number badge (01, 02, 03...)
- Title (editable inline text field)
- Learning objective (editable inline textarea)
- "~X minutes · N slides" metadata row
- Regulation tags (display-only chips, e.g., "California FEHA")

Inline editing:
- Title: max 100 characters, show character count when focused.
- Learning objective: max 300 characters, show character count when focused.
- Changes are tracked in component state. Edits are submitted as part of the approval payload.
- Do not auto-save — edits are only sent on approval.

### 7.3 CurriculumApproveBar

Sticky footer bar visible when the author is reviewing.

Contains:
- "Reject and redesign" button (secondary, opens CurriculumRejectForm).
- "Approve curriculum" button (primary, submits approval).

Before the approve button is clicked, show a tooltip or subtext: "Approving will begin slide generation for all sub-modules. This uses X additional credits."

On approve click:
1. Show a confirmation dialog: "Approve this curriculum? This will use X credits for slide generation."
2. On confirm: call the stub for `POST /api/v1/fabrication/requests/:requestId/curriculum/approve` with the current (possibly edited) sub-module list.
3. On 200: transition to a "Generating slides..." message (Stage 02 UI — not built yet). For Stage 01, show a placeholder: "Curriculum approved. Slide generation is beginning — this feature is coming in the next stage."
4. On 402 or other error: show an inline error with the message.

### 7.4 CurriculumRejectForm

A slide-in panel or modal triggered by the "Reject and redesign" button.

Contains:
- A read-only summary of what is being rejected.
- A textarea: "What should change?" — required, max 800 characters.
- "Cancel" and "Reject and re-generate" buttons.

On re-generate:
1. Call the stub for `POST /api/v1/fabrication/requests/:requestId/curriculum/reject`.
2. On 200 with `status: CURRICULUM_GENERATING`: transition UI back to `GeneratingStep` and resume polling.
3. Show a brief confirmation toast: "Redesigning curriculum with your feedback..."

---

## 8. Error and Edge State Handling

Every interactive step must handle the following conditions explicitly:

| Condition | UI behavior |
|---|---|
| 402 Insufficient credits | Inline error: "Insufficient credits (need X, have Y). Contact your administrator." Disable submit. |
| 403 Unauthorized | Redirect to the studio home with toast: "You do not have permission to access this resource." |
| 409 Conflict | Toast: "This action is not valid for the current state. Refreshing..." then re-poll status. |
| 503 Provider unavailable | Show the `WAITING_FOR_PROVIDER` state (§6.2). |
| Network error during poll | Show a subtle "Reconnecting..." indicator. Continue polling with backoff. Do not unmount the step. |
| Empty curriculum returned | Show error: "The AI could not generate a valid curriculum for this topic. Please try again." with retry button. |
| Author navigates away during generation | `requestId` in URL ensures recovery on return. No warning modal needed in MVP. |

---

## 9. API Contract (Stub Reference)

Implement all HTTP calls as stub functions in `src/lib/fabrication-api.ts`. The stubs return hardcoded responses matching the shapes below. When the Codex agent delivers real endpoints, only the stub functions need to be replaced — component code must not change.

```typescript
// src/lib/fabrication-api.ts (stub implementation)

export async function submitFabricationRequest(input: IntakeFormInput): Promise<{
  requestId: string;
  status: string;
  estimatedCreditCost: number;
  creditBalance: number;
}> { /* stub */ }

export async function getFabricationRequest(requestId: string): Promise<{
  requestId: string;
  title: string;
  status: FabricationStatus;
  createdAt: string;
  curriculum: CurriculumOutline | null;
}> { /* stub */ }

export async function approveCurriculum(requestId: string, edits: SubModuleEdit[]): Promise<{
  requestId: string;
  status: string;
}> { /* stub */ }

export async function rejectCurriculum(requestId: string, rejectionNotes: string): Promise<{
  requestId: string;
  status: string;
  estimatedCreditCost: number;
}> { /* stub */ }
```

### Stub response shapes

**submitFabricationRequest stub response:**
```json
{
  "requestId": "fab_req_stub_001",
  "status": "CURRICULUM_GENERATING",
  "estimatedCreditCost": 8,
  "creditBalance": 240
}
```

**getFabricationRequest stub responses (cycle through these during polling to simulate generation):**

First 2 calls (simulating in-progress):
```json
{
  "requestId": "fab_req_stub_001",
  "title": "Workplace Harassment Prevention",
  "status": "CURRICULUM_GENERATING",
  "createdAt": "2026-06-13T10:00:00Z",
  "curriculum": null
}
```

Subsequent calls (simulating completion):
```json
{
  "requestId": "fab_req_stub_001",
  "title": "Workplace Harassment Prevention",
  "status": "CURRICULUM_REVIEW",
  "createdAt": "2026-06-13T10:00:00Z",
  "curriculum": {
    "curriculumId": "curr_stub_001",
    "totalEstimatedMinutes": 28,
    "subModules": [
      {
        "subModuleId": "sm_001",
        "title": "Understanding Workplace Harassment",
        "learningObjective": "Identify what constitutes workplace harassment under California FEHA.",
        "estimatedMinutes": 7,
        "slideCount": 4,
        "regulationReferences": ["California FEHA", "SB 1343"]
      },
      {
        "subModuleId": "sm_002",
        "title": "Reporting and Response Procedures",
        "learningObjective": "Follow the correct reporting procedure when a concern is observed.",
        "estimatedMinutes": 6,
        "slideCount": 3,
        "regulationReferences": ["SB 1343"]
      },
      {
        "subModuleId": "sm_003",
        "title": "Bystander Responsibilities",
        "learningObjective": "Recognize the role of bystanders in preventing and reporting harassment.",
        "estimatedMinutes": 7,
        "slideCount": 4,
        "regulationReferences": ["California FEHA"]
      },
      {
        "subModuleId": "sm_004",
        "title": "Knowledge Check",
        "learningObjective": "Confirm understanding of reporting obligations and escalation paths.",
        "estimatedMinutes": 8,
        "slideCount": 3,
        "regulationReferences": ["SB 1343"]
      }
    ]
  }
}
```

**approveCurriculum stub response:**
```json
{
  "requestId": "fab_req_stub_001",
  "status": "CONTENT_GENERATING"
}
```

**rejectCurriculum stub response:**
```json
{
  "requestId": "fab_req_stub_001",
  "status": "CURRICULUM_GENERATING",
  "estimatedCreditCost": 8
}
```

---

## 10. TypeScript Types

Define these types in `src/types/fabrication.ts`. They must match the API contract exactly:

```typescript
export type FabricationStatus =
  | "INTAKE_COMPLETE"
  | "CURRICULUM_GENERATING"
  | "CURRICULUM_REVIEW"
  | "CURRICULUM_APPROVED"
  | "CONTENT_GENERATING"
  | "CONTENT_REVIEW"
  | "CONTENT_APPROVED"
  | "ASSET_SOURCING"
  | "COMPILING"
  | "DRAFT_READY"
  | "FAILED"
  | "WAITING_FOR_PROVIDER";

export interface IntakeFormInput {
  title: string;
  targetCompetencyIds: string[];
  jurisdiction: string;
  industry: string;
  orgRequirements?: string;
  estimatedDurationMinutes?: number;
}

export interface SubModuleOutline {
  subModuleId: string;
  title: string;
  learningObjective: string;
  estimatedMinutes: number;
  slideCount: number;
  regulationReferences: string[];
}

export interface CurriculumOutline {
  curriculumId: string;
  totalEstimatedMinutes: number;
  subModules: SubModuleOutline[];
}

export interface SubModuleEdit {
  subModuleId: string;
  title: string;
  learningObjective: string;
  estimatedMinutes: number;
}

export interface FabricationRequestDetail {
  requestId: string;
  title: string;
  status: FabricationStatus;
  createdAt: string;
  curriculum: CurriculumOutline | null;
}
```

No `any` types. No `// @ts-ignore`. TypeScript strict mode applies.

---

## 11. Constraints

**No business logic in components.** Components call API stubs and render responses. Validation logic (character limits, field requirements) lives in the form component, not in business-layer files.

**Use the existing design system.** Do not introduce new color values, fonts, or spacing tokens. Reference `handoff/09-ux-design/Design_System.md` for all visual decisions. Match the style of `src/components/modules/ModulePreview.tsx` and existing authoring components for visual consistency.

**Accessibility.** Every form field has an associated `<label>`. Focus order is logical. Error messages are associated with their input via `aria-describedby`. The generation progress indicator uses `aria-live="polite"` for status updates.

**Do not modify the existing `Slide` type in `src/data/modules.ts`.** The new components do not consume that type. Fabrication types are in `src/types/fabrication.ts`.

**Do not import from `src/template-system/`.** The curriculum review UI does not render slide templates. It renders a text outline only. Template rendering is wired in Stage 02 and Stage 03.

**requestId persistence in URL.** Use Next.js `useSearchParams` / `router.replace` to keep `requestId` in the URL so authors can recover a generation in progress after page reload or navigation.

**Polling interval: 3 seconds.** Use `setInterval` with cleanup on unmount. Do not poll when the tab is not visible (`document.visibilityState`). Stop polling on terminal states: `CURRICULUM_REVIEW`, `FAILED`, `WAITING_FOR_PROVIDER`, `DRAFT_READY`.

**Form state persistence.** If the author starts filling the intake form and navigates away, the form resets on return. No draft persistence in MVP.

---

## 12. Success Criteria

The Stage 01 UI is complete when all of the following are true:

1. Navigating to `/generate` renders the intake form with all required fields.
2. Submitting the form with valid data transitions the UI to the generation progress screen with a visible stage indicator.
3. The progress screen polls the stub and, after 2 simulated in-progress responses, automatically transitions to the curriculum review screen.
4. The curriculum review screen displays all stub sub-modules as editable cards.
5. Editing a sub-module title or learning objective and clicking "Approve curriculum" sends the edited values in the approval payload.
6. Clicking "Reject and redesign", filling rejection notes, and confirming transitions the UI back to the generation progress screen.
7. Navigating to `/generate?requestId=fab_req_stub_001` directly (simulating a return) resumes from the polling state without showing the intake form.
8. The credit estimation panel in the intake form shows the breakdown and disables submit when the stub balance is set below the estimate.
9. The "Approve curriculum" confirmation dialog shows the additional credit cost before committing.
10. All interactive elements are keyboard-navigable. All form fields have visible labels. Error messages are announced to screen readers via `aria-live` or `aria-describedby`.
11. No TypeScript errors. No `any` types. Strict mode passes.
