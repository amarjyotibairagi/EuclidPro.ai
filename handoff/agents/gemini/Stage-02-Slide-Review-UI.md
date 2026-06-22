# Stage 02 — Slide Review UI

**Target agent:** Gemini Flash / Cline  
**Stage scope:** Slides stage UI, Slide Blueprint review, per-slide editing, G2 approval workflow  
**Parallel counterpart:** `handoff/agents/codex/Stage-02-Slide-Orchestrator.md`  
**Status:** Ready for implementation  
**Version:** 1.0  
**Date:** 2026-06-13  

---

## 1. Purpose

Stage 02 UI extends the existing generation flow shell to cover the full Slides stage — from triggering slide generation after Module Blueprint approval, through the G2 gate where the author inspects the AI-produced Slide Blueprint, edits individual slide metadata, and either approves or rejects the plan.

This stage adds two new steps to the existing `GenerationFlowShell`: a `SlidesGeneratingStep` (showing async generation progress via polling) and a `SlidesReviewStep` (the G2 gate, with per-slide editing, navigation, and approve/reject controls). Both are wired against stub API functions. All real HTTP calls are replaced by the Codex agent's endpoints without any component code changes.

Stage 02 UI does not implement slide content rendering, template viewers, image previews, or assessment display. Those belong to Stage 03.

---

## 2. Scope

**In scope:**

- Extend `src/components/studio/GenerationFlowShell.tsx` to add two new flow steps after `CurriculumReviewStep`.
- Extend `src/components/studio/GenerationStepIndicator.tsx` to show the new Slides step.
- New components (all in `src/components/studio/`):
  - `SlidesGeneratingStep` — polls slide orchestrator while generation is in progress.
  - `SlidesReviewStep` — G2 gate; renders the Slide Blueprint for review.
  - `SlideCard` — displays one slide from the blueprint; inline-editable.
  - `SlideDetailEditor` — expanded editor panel for a single slide's editable fields.
  - `SlideNavigation` — previous/next navigation between slides within the review step.
  - `SlidesApproveBar` — sticky bottom bar with approve and reject controls.
  - `SlidesRejectForm` — slide-in panel for rejection notes before re-roll.
- New stub API file: `src/lib/slide-orchestrator-api.ts`.
- New TypeScript types: `src/types/slideBlueprint.ts`.
- URL state extension: `slideBlueprintId` added to URL search params (alongside existing `requestId`/`blueprintId`).
- All HTTP calls are stubs returning hardcoded shapes from Appendix A of the Codex handoff.

**Out of scope:**

- Backend service, API routes, database — see `handoff/agents/codex/Stage-02-Slide-Orchestrator.md`.
- Slide content rendering (T1–T6 or IT1–IT4 template rendering) — Stage 03.
- Image preview or asset selection UI — Stage 03.
- Assessment question UI — Stage 03+.
- Any modification to the existing template system (`src/template-system/`) — locked; read-only.
- The existing `app/studio/page.tsx` Module Viewer — do not touch; it is a separate workflow.

---

## 3. Architecture References

Read before writing any component:

| Document | What to extract |
|---|---|
| `handoff/11-ai-agent-handoff/coding_standards.md` | File naming, component naming, React patterns, TypeScript strict mode |
| `handoff/11-ai-agent-handoff/ui_guidelines.md` | Design system, spacing, component library, accessibility |
| `handoff/09-ux-design/Design_System.md` | Color tokens, typography, component variants |
| `handoff/09-ux-design/Accessibility_Guidelines.md` | ARIA, keyboard navigation, screen reader rules |
| `handoff/agents/codex/Stage-02-Slide-Orchestrator.md` | §5 (API response shapes), §6.1 (SlideBlueprintItem TypeScript types), Appendix A (API contract and status codes) — this is the single source of truth for all stub shapes |
| `Architecture/SlideRuntimeContract.md` | §2.1 field definitions and character limits — use these to set textarea max-length and character counter thresholds |
| `Architecture/Slides.md` | §3 Scenario Library group names — used for display labels on slide cards |
| `src/components/studio/GenerationFlowShell.tsx` | **Read this first.** Understand existing step state machine, URL param handling, and polling logic before modifying |
| `src/components/studio/GenerationStepIndicator.tsx` | **Read this first.** Understand existing step indicator structure before adding a new step |
| `src/components/studio/CurriculumReviewStep.tsx` | Reference for review step layout patterns, card structure, approve/reject bar shape |
| `src/components/studio/GeneratingStep.tsx` | Reference for generating step polling pattern and status transition logic |
| `src/lib/fabrication-api.ts` | Existing stub pattern — mirror the file structure for `slide-orchestrator-api.ts` |
| `src/types/fabrication.ts` | Existing type pattern — mirror for `slideBlueprint.ts` |

---

## 4. Route and URL State

### 4.1 Route

No new routes. All Slide stage UI lives within the existing route:

```
app/(studio)/generate/page.tsx
```

### 4.2 URL Search Params

The existing route uses `blueprintId` (or `requestId`) to allow page recovery. Add a second param:

```
/generate?blueprintId=bp_xxx&slideBlueprintId=sb_xxx
```

- `blueprintId` — the module blueprint ID (already handled by Stage 01 flow).
- `slideBlueprintId` — added by Stage 02. Set in the URL when the slide orchestration job is initiated. Allows recovery if the author navigates away during slide generation.

On page load, if both params are present:
- Skip the intake and module blueprint generation steps.
- If `slideBlueprintId` is present and the status is `PENDING_REVIEW`, skip directly to `SlidesReviewStep`.
- If `slideBlueprintId` is present and the status is `GENERATING`, resume polling in `SlidesGeneratingStep`.

Use Next.js `useSearchParams` / `router.replace` to manage URL state. Do not use `router.push` (it adds browser history entries for each step transition).

---

## 5. Component Tree Changes

### 5.1 Additions to `GenerationFlowShell`

The shell already manages an active step enum. Add two new values to that enum:

```typescript
type GenerationStep =
  | "INTAKE"
  | "MODULE_GENERATING"
  | "MODULE_REVIEW"
  | "SLIDES_GENERATING"   // NEW
  | "SLIDES_REVIEW";      // NEW
```

After the author approves the Module Blueprint in `CurriculumReviewStep`, the shell transitions to `SLIDES_GENERATING`. The approve action calls `initiateSlideBlueprintGeneration(moduleBlueprintId)` from `slide-orchestrator-api.ts` and then sets the returned `slideBlueprintId` in URL state before entering the new step.

### 5.2 New Component Tree

```
GenerationFlowShell (existing — extended)
├── GenerationStepIndicator (existing — extended with Slides step)
├── IntakeFormStep (existing — unchanged)
├── GeneratingStep (existing — unchanged; used for module blueprint generation)
├── CurriculumReviewStep (existing — unchanged; approve button triggers slide gen)
├── SlidesGeneratingStep (NEW)
│   └── [polls GET /v1/slide-orchestrator/blueprints/:id]
└── SlidesReviewStep (NEW)
    ├── SlideNavigation (NEW)
    ├── SlideCard (NEW — one per slide, current slide highlighted)
    │   └── SlideDetailEditor (NEW — expanded for the active slide)
    └── SlidesApproveBar (NEW)
        └── SlidesRejectForm (NEW — slide-in panel)
```

All new components go in `src/components/studio/`. Do not create a new subdirectory.

---

## 6. GenerationStepIndicator Extension

Read `GenerationStepIndicator.tsx` before modifying it.

Add a "Slides" step to the existing step list. The indicator must show four steps:

1. Module blueprint (already exists — may be labeled "Blueprint" or "Curriculum")
2. Review blueprint (already exists — G1 gate)
3. **Slides** (new — G2 gate)
4. **Review slides** (new — G2 approval)

The active step highlights at "Slides" during `SLIDES_GENERATING` and at "Review slides" during `SLIDES_REVIEW`. Completed steps show a checkmark. Future steps are dimmed.

Match the exact visual style of the existing step indicator. Do not introduce new design tokens.

---

## 7. SlidesGeneratingStep

Polls `GET /v1/slide-orchestrator/blueprints/:id` every 3 seconds.

### 7.1 Visual Requirements

- Show the module name (read from the `GenerationFlowShell` state — it was captured during module blueprint generation).
- Show a stage indicator: "Sequencing slides → Assigning templates → Building plan → Ready for review"
- Animate the active stage with a subtle pulse. Completed stages show a checkmark. Match the animation style of the existing `GeneratingStep`.
- Show elapsed time (e.g., "Building plan... 18s").
- Do not show a progress percentage.

### 7.2 Status Transitions

| API `status` | UI behavior |
|---|---|
| `GENERATING` | Animate active stage; continue polling |
| `PENDING_REVIEW` | Stop polling; transition immediately to `SlidesReviewStep` |
| `FAILED` | Show: "Something went wrong while planning your slides. Please try again." Show a "Retry" button that calls `initiateSlideBlueprintGeneration` again with the same `moduleBlueprintId`. |

Polling stops on `PENDING_REVIEW` or `FAILED`.

Stop polling when `document.visibilityState === "hidden"`. Resume when the tab becomes visible again.

---

## 8. SlidesReviewStep

The G2 gate. The author sees all slides from the Slide Blueprint, can inspect each one, edit permitted fields, and approve or reject the plan.

### 8.1 Layout

Two-panel layout on viewports ≥ 1024px; single column on narrower viewports.

**Left panel (35%):** Scrollable slide list — one `SlideCard` per slide, grouped by topic. A topic group header appears before the first slide in each topic:

```
Topic 01: Stop Work Authority
  Slide 1 — T1 — Stop Work Authority
  Slide 2 — T2 — When to Stop Work
  Slide 3 — IT1 — Knowledge Check

Topic 02: Reporting Procedures
  Slide 4 — T4 — Report a Concern
  ...
```

Topic group headers display: topic number badge, topic title, slide count for that topic. Group headers are not editable.

Clicking a slide card in the left panel sets it as the active slide and scrolls the right panel to the `SlideDetailEditor`.

**Right panel (65%):** Shows the `SlideDetailEditor` for the currently active slide, and the `SlidesApproveBar` pinned to the bottom.

### 8.2 SlideCard

Each card in the left panel slide list displays:

- Template badge (e.g., "T1", "IT4") — colored by type: learning templates in one color, interaction templates in another. Use the existing design system color tokens.
- Slide sequence number (e.g., "01").
- Slide title (truncated to one line).
- Scenario group label (e.g., "Information", "Process").
- Learning importance badge ("critical", "high", "medium", "low") — match importance to a semantic color from the design system (e.g., critical = red-adjacent, high = amber-adjacent).

The currently active slide card has a visible selected state (border highlight or background change using existing design system tokens).

SlideCard is not editable inline. Clicking it opens the slide in the right-panel `SlideDetailEditor`.

### 8.3 SlideNavigation

Appears above the `SlideDetailEditor` in the right panel.

Contains:
- "← Previous" and "Next →" buttons.
- Slide position indicator: "Slide 3 of 12".

The buttons are disabled at the first and last slide respectively. Keyboard: left/right arrow keys navigate between slides when focus is inside the right panel.

### 8.4 SlideDetailEditor

The main editing surface for the currently active slide.

Displays (read-only, not editable):
- Template ID badge and full template name (e.g., "T1 — Single Focus").
- Slide type ("Learning" or "Interaction").
- Scenario group.
- Topic reference (topic title from the parent module blueprint, shown as a subtitle).

Displays and allows editing:
- **Title** — text input. Max 80 characters. Show character count when focused. Required.
- **Learning point** — textarea. Max 240 characters. Show character count when focused. Required.
- **Content intent** — textarea. Max 320 characters. Show character count when focused. Required.
- **Learning importance** — single-select dropdown: critical / high / medium / low.

Displays (read-only, expandable):
- **Image intent** — collapsible section. For each `imageIntent` entry, show: `binding`, `required` flag, `keywords` (comma-separated), `description`, `style`, `orientation`. These fields are not editable in Stage 02.
- **Icon intent** — collapsible section. For each `iconIntent` entry, show: `binding`, `keywords`, `category`, `style`. Not editable.
- **Assessment coverage** — collapsible section. For each entry, show: `topic`, `importance`, `coverageReason`. Not editable.

Editing behavior:
- Changes are tracked in component state.
- No auto-save. Changes are only sent on approval.
- Unsaved changes on a slide are indicated by a subtle "Edited" dot on the slide card in the left panel.
- If the author navigates to another slide without saving, changes are preserved in the local state (not lost until the component unmounts).

### 8.5 SlidesApproveBar

Sticky footer bar in the right panel, always visible.

Contains:
- Summary row: "N slides across M topics"
- "Reject and redesign" button (secondary style) — opens `SlidesRejectForm`.
- "Approve slide plan" button (primary style) — submits approval.

Before the approve button is clicked, show helper text: "Approving will lock the slide structure and begin content generation."

On approve click:
1. Show a confirmation dialog: "Approve this slide plan? This will begin content generation for all N slides."
2. On confirm: call `approveSlideBlueprintStub(slideBlueprintId, edits)` where `edits` is the array of edited slides (only slides that were modified by the author).
3. On 200: show a success state in the shell: "Slide plan approved. Content generation is beginning — this feature is coming in the next stage."
4. On 409: show inline error: "This slide plan has already been approved. Refreshing..." then re-poll status.
5. On any other error: show inline error with the response message.

### 8.6 SlidesRejectForm

A slide-in panel or modal triggered by "Reject and redesign".

Contains:
- Read-only summary: "You are rejecting a plan of N slides across M topics."
- Label: "What should change in the slide plan?"
- Textarea — required, max 800 characters, show character count.
- "Cancel" and "Reject and re-plan" buttons.

On re-plan:
1. Validate that the textarea is not empty. Show inline error if empty.
2. Call `rejectSlideBlueprintStub(slideBlueprintId, rejectionNotes)`.
3. On 200 with `status: "GENERATING"`: close the panel, transition the shell to `SlidesGeneratingStep`, set `slideBlueprintId` in URL state (it stays the same ID, status changes server-side), resume polling.
4. On 422 (`MAX_REROLL_LIMIT_REACHED`): show error: "The maximum number of re-plans has been reached for this module. Contact support or restart generation." Disable the reject button.
5. Show a toast: "Redesigning slide plan with your feedback..."

---

## 9. CurriculumReviewStep Modification

The existing `CurriculumReviewStep` must be extended to trigger slide generation on approval.

**Change only the approve button behavior:**

After the existing approval API call (`approveCurriculum`) returns 200, immediately call:

```typescript
const { slideBlueprintId } = await initiateSlideBlueprintGeneration(moduleBlueprintId);
```

Then:
1. Set `slideBlueprintId` in URL state.
2. Transition `GenerationFlowShell` to `SLIDES_GENERATING`.

The stage 01 placeholder text ("Curriculum approved. Slide generation is beginning — this feature is coming in the next stage.") is removed and replaced by the actual `SlidesGeneratingStep`.

Do not change the CurriculumReviewStep for any other purpose. Do not change its layout, card structure, or reject flow.

---

## 10. API Stubs

All HTTP calls are stubbed in `src/lib/slide-orchestrator-api.ts`. When the Codex agent delivers real endpoints, only the stub functions change — no component code changes.

```typescript
// src/lib/slide-orchestrator-api.ts

export async function initiateSlideBlueprintGeneration(
  moduleBlueprintId: string
): Promise<{
  slideBlueprintId: string;
  moduleBlueprintId: string;
  status: SlideBlueprintStatus;
}> { /* stub — see §10.1 */ }

export async function getSlideBlueprintDetail(
  slideBlueprintId: string
): Promise<SlideBlueprintDetail> { /* stub — see §10.2 */ }

export async function approveSlideBlueprintStub(
  slideBlueprintId: string,
  edits: SlideBlueprintEdit[]
): Promise<{
  slideBlueprintId: string;
  status: SlideBlueprintStatus;
}> { /* stub — see §10.3 */ }

export async function rejectSlideBlueprintStub(
  slideBlueprintId: string,
  rejectionNotes: string
): Promise<{
  slideBlueprintId: string;
  status: SlideBlueprintStatus;
  generationCount: number;
}> { /* stub — see §10.4 */ }
```

Match the mock/live mode pattern already used in `src/lib/fabrication-api.ts` (check `isMockMode()` before using hardcoded responses). The real base URL reads from the existing environment config used by `fabrication-api.ts`.

### 10.1 initiateSlideBlueprintGeneration stub response

```json
{
  "slideBlueprintId": "sb_stub_001",
  "moduleBlueprintId": "bp_stub_001",
  "status": "GENERATING"
}
```

### 10.2 getSlideBlueprintDetail stub responses

Cycle through these responses during polling to simulate generation progress.

First 3 calls (simulating in-progress):
```json
{
  "slideBlueprintId": "sb_stub_001",
  "moduleBlueprintId": "bp_stub_001",
  "status": "GENERATING",
  "totalSlideCount": null,
  "slides": null,
  "generationCount": 1,
  "createdAt": "2026-06-13T10:20:00Z",
  "updatedAt": "2026-06-13T10:20:01Z"
}
```

Subsequent calls (simulating completion):
```json
{
  "slideBlueprintId": "sb_stub_001",
  "moduleBlueprintId": "bp_stub_001",
  "status": "PENDING_REVIEW",
  "totalSlideCount": 8,
  "slides": [
    {
      "slideId": "slide-harassment-001",
      "moduleId": "topic-harassment-basics",
      "topicId": "topic-harassment-basics",
      "slideSequence": 1,
      "slideType": "learning",
      "templateId": "T1",
      "title": "What Is Workplace Harassment",
      "learningPoint": "Workplace harassment is any unwelcome conduct based on a protected characteristic that creates a hostile work environment.",
      "learningImportance": "critical",
      "contentIntent": "Define workplace harassment clearly and memorably as the foundation for the module.",
      "content": {},
      "imageIntent": [
        {
          "binding": "PH_MEDIA",
          "required": true,
          "keywords": ["workplace", "professional environment", "respect"],
          "description": "A respectful, professional workplace scene showing diverse colleagues collaborating.",
          "style": "professional training illustration",
          "orientation": "landscape"
        }
      ],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Harassment definition",
          "importance": "critical",
          "coverageReason": "Learners must be able to identify what constitutes workplace harassment."
        }
      ],
      "scenarioGroup": "Information",
      "interactionGoal": null
    },
    {
      "slideId": "slide-harassment-002",
      "moduleId": "topic-harassment-basics",
      "topicId": "topic-harassment-basics",
      "slideSequence": 2,
      "slideType": "learning",
      "templateId": "T2",
      "title": "Forms of Harassment",
      "learningPoint": "Harassment may be verbal, physical, or visual and can occur in person or through digital channels.",
      "learningImportance": "high",
      "contentIntent": "List the main forms of harassment so learners can recognize them in varied situations.",
      "content": {},
      "imageIntent": [],
      "iconIntent": [
        {
          "binding": "item-verbal",
          "keywords": ["speech", "verbal", "conversation"],
          "category": "action",
          "style": "outline"
        }
      ],
      "assessmentCoverage": [
        {
          "topic": "Forms of harassment",
          "importance": "high",
          "coverageReason": "Assessment should verify learners can name and recognize different harassment forms."
        }
      ],
      "scenarioGroup": "Information",
      "interactionGoal": null
    },
    {
      "slideId": "slide-harassment-003",
      "moduleId": "topic-harassment-basics",
      "topicId": "topic-harassment-basics",
      "slideSequence": 3,
      "slideType": "interaction",
      "templateId": "IT1",
      "title": "Knowledge Check",
      "learningPoint": "Confirm the learner can identify a workplace harassment scenario.",
      "learningImportance": "critical",
      "contentIntent": "Present a recall question testing the learner's understanding of the harassment definition.",
      "content": {},
      "imageIntent": [],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Harassment recognition",
          "importance": "critical",
          "coverageReason": "This check confirms the learner can apply the definition before the module continues."
        }
      ],
      "scenarioGroup": "Interaction",
      "interactionGoal": "Verify the learner can identify workplace harassment from a described scenario."
    },
    {
      "slideId": "slide-reporting-001",
      "moduleId": "topic-reporting-procedure",
      "topicId": "topic-reporting-procedure",
      "slideSequence": 1,
      "slideType": "learning",
      "templateId": "T4",
      "title": "How to Report a Concern",
      "learningPoint": "A harassment concern should be reported through a clear sequence: observe, document, report, and follow up.",
      "learningImportance": "critical",
      "contentIntent": "Walk the learner through the step-by-step reporting workflow as a sequential process.",
      "content": {},
      "imageIntent": [],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Reporting sequence",
          "importance": "critical",
          "coverageReason": "Assessment should verify the learner knows the correct reporting order."
        }
      ],
      "scenarioGroup": "Process",
      "interactionGoal": null
    },
    {
      "slideId": "slide-reporting-002",
      "moduleId": "topic-reporting-procedure",
      "topicId": "topic-reporting-procedure",
      "slideSequence": 2,
      "slideType": "learning",
      "templateId": "T3",
      "title": "Report Early vs Delay",
      "learningPoint": "Early reporting reduces harm and preserves evidence; delaying a report can make a concern harder to resolve.",
      "learningImportance": "high",
      "contentIntent": "Compare the outcomes of early reporting against delay to reinforce timely action.",
      "content": {},
      "imageIntent": [],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Early reporting behavior",
          "importance": "high",
          "coverageReason": "Learners should understand why reporting promptly matters."
        }
      ],
      "scenarioGroup": "Explanation",
      "interactionGoal": null
    },
    {
      "slideId": "slide-reporting-003",
      "moduleId": "topic-reporting-procedure",
      "topicId": "topic-reporting-procedure",
      "slideSequence": 3,
      "slideType": "learning",
      "templateId": "T6",
      "title": "A Concern Left Unreported",
      "learningPoint": "Concerns that are not reported can escalate and affect the wider team.",
      "learningImportance": "high",
      "contentIntent": "Present a case study showing the consequences of delayed or absent reporting.",
      "content": {},
      "imageIntent": [],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Consequences of non-reporting",
          "importance": "high",
          "coverageReason": "Assessment may test understanding of reporting obligations and consequences."
        }
      ],
      "scenarioGroup": "Application",
      "interactionGoal": null
    },
    {
      "slideId": "slide-reporting-004",
      "moduleId": "topic-reporting-procedure",
      "topicId": "topic-reporting-procedure",
      "slideSequence": 4,
      "slideType": "interaction",
      "templateId": "IT4",
      "title": "Scenario Decision",
      "learningPoint": "Learners should choose the correct response when observing a potential harassment situation.",
      "learningImportance": "critical",
      "contentIntent": "Present a workplace scenario requiring the learner to decide whether and how to report.",
      "content": {},
      "imageIntent": [],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Applied reporting judgment",
          "importance": "critical",
          "coverageReason": "Assessment should verify the learner can select the right response in a realistic situation."
        }
      ],
      "scenarioGroup": "Interaction",
      "interactionGoal": "Learner must choose the safest and most appropriate action when a potential harassment incident is observed."
    },
    {
      "slideId": "slide-reinforcement-001",
      "moduleId": "topic-reporting-procedure",
      "topicId": "topic-reporting-procedure",
      "slideSequence": 5,
      "slideType": "learning",
      "templateId": "T1",
      "title": "Your Responsibility",
      "learningPoint": "Every employee has a duty to report harassment — this is protected by law and company policy.",
      "learningImportance": "critical",
      "contentIntent": "Close the module with a strong, memorable reminder of the legal and ethical obligation to report.",
      "content": {},
      "imageIntent": [
        {
          "binding": "PH_MEDIA",
          "required": true,
          "keywords": ["responsibility", "commitment", "workplace"],
          "description": "An image conveying personal responsibility and commitment in a professional context.",
          "style": "professional training illustration",
          "orientation": "landscape"
        }
      ],
      "iconIntent": [],
      "assessmentCoverage": [
        {
          "topic": "Reporting obligation",
          "importance": "critical",
          "coverageReason": "Assessment must confirm the learner understands the duty to report as a legal obligation."
        }
      ],
      "scenarioGroup": "Reinforcement",
      "interactionGoal": null
    }
  ],
  "generationCount": 1,
  "createdAt": "2026-06-13T10:20:00Z",
  "updatedAt": "2026-06-13T10:20:52Z"
}
```

### 10.3 approveSlideBlueprintStub stub response

```json
{
  "slideBlueprintId": "sb_stub_001",
  "status": "APPROVED"
}
```

### 10.4 rejectSlideBlueprintStub stub response

```json
{
  "slideBlueprintId": "sb_stub_001",
  "status": "GENERATING",
  "generationCount": 2
}
```

---

## 11. TypeScript Types

Define in `src/types/slideBlueprint.ts`. These types must match the API contract in `handoff/agents/codex/Stage-02-Slide-Orchestrator.md §6.1` exactly.

```typescript
export type SlideBlueprintStatus =
  | "GENERATING"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "FAILED";

export type SlideType = "learning" | "interaction";

export type LearningTemplateId = "T1" | "T2" | "T3" | "T4" | "T5" | "T6";
export type InteractionTemplateId = "IT1" | "IT2" | "IT3" | "IT4";
export type TemplateId = LearningTemplateId | InteractionTemplateId;

export type Importance = "critical" | "high" | "medium" | "low";

export type ScenarioGroup =
  | "Information"
  | "Explanation"
  | "Process"
  | "Visual"
  | "Application"
  | "Behaviour"
  | "Reinforcement"
  | "Interaction"
  | "Assessment";

export interface ImageIntent {
  binding?: string;
  required: boolean;
  keywords: string[];
  description: string;
  style: string;
  orientation: "landscape" | "portrait" | "square" | "wide" | "any";
}

export interface IconIntent {
  binding?: string;
  keywords: string[];
  category:
    | "conceptual" | "safety" | "process" | "compliance" | "action"
    | "navigation" | "status" | "industry" | "object";
  style: "outline" | "filled" | "duotone" | "line" | "solid";
}

export interface AssessmentCoverage {
  topic: string;
  importance: Importance;
  coverageReason: string;
}

export interface SlideBlueprintItem {
  slideId: string;
  moduleId: string;
  topicId: string;
  slideSequence: number;
  slideType: SlideType;
  templateId: TemplateId;
  title: string;
  learningPoint: string;
  learningImportance: Importance;
  contentIntent: string;
  content: Record<string, never>;
  imageIntent: ImageIntent[];
  iconIntent: IconIntent[];
  assessmentCoverage: AssessmentCoverage[];
  scenarioGroup: ScenarioGroup;
  interactionGoal: string | null;
}

export interface SlideBlueprintDetail {
  slideBlueprintId: string;
  moduleBlueprintId: string;
  status: SlideBlueprintStatus;
  totalSlideCount: number | null;
  slides: SlideBlueprintItem[] | null;
  generationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SlideBlueprintEdit {
  slideId: string;
  title: string;
  learningPoint: string;
  contentIntent: string;
  learningImportance: Importance;
}
```

No `any` types. No `// @ts-ignore`. TypeScript strict mode applies to all new files.

---

## 12. Constraints

**No business logic in components.** Components call stub functions and render responses. Validation (character limits, required fields) lives only in the form component, not in utility files or types.

**Do not modify the template system.** `src/template-system/` is locked. Stage 02 UI does not render slide templates — it displays slide metadata only (title, learningPoint, contentIntent, templateId labels). No `SlideRenderer`, no template imports.

**Do not re-implement generation polling.** The existing `GeneratingStep` has a polling pattern. Mirror that pattern in `SlidesGeneratingStep` — do not build a new polling mechanism. Check the existing component first.

**Use the existing design system.** No new color values, fonts, or spacing tokens. All visual decisions must reference `handoff/09-ux-design/Design_System.md`. Style new components to match `CurriculumReviewStep` and `SubModuleCard` for visual consistency.

**Accessibility.** Every editable field has a `<label>`. Focus order is logical (left panel → right panel top to bottom → approve bar). `SlideNavigation` arrow buttons have `aria-label`. The slide list has `role="list"` with `role="listitem"` on each card. Error messages use `aria-describedby`. Generation progress uses `aria-live="polite"`.

**slideBlueprintId in URL.** Use `useSearchParams` and `router.replace` (not `push`) to maintain `slideBlueprintId` in the URL so the author can recover the Slides step after a page reload or tab close.

**Polling interval: 3 seconds.** Use `setInterval` with cleanup on unmount. Do not poll when `document.visibilityState === "hidden"`. Stop polling on `PENDING_REVIEW`, `APPROVED`, or `FAILED`.

**No content rendering.** Stage 02 UI does not render the `content` field of any slide. It does not import or render `T1SingleFocusRenderer`, `T2ListRenderer`, or any other renderer from `src/template-system/renderers/`. The `content` field is always `{}` at this stage — do not try to display it.

**Edit scope is limited.** The `SlideDetailEditor` allows editing only: `title`, `learningPoint`, `contentIntent`, `learningImportance`. It must not expose inputs for `templateId`, `slideType`, `scenarioGroup`, `imageIntent`, `iconIntent`, `assessmentCoverage`, or `topicId`. These are displayed read-only.

**No duplicate API files.** All slide orchestrator stubs go in `src/lib/slide-orchestrator-api.ts`. Do not add slide orchestrator calls to `fabrication-api.ts`.

---

## 13. Success Criteria

The Stage 02 UI is complete when all of the following are true:

1. Approving a module blueprint in `CurriculumReviewStep` calls `initiateSlideBlueprintGeneration`, sets `slideBlueprintId` in the URL, and transitions the shell to `SlidesGeneratingStep`.
2. `SlidesGeneratingStep` polls the stub every 3 seconds. After 3 simulated `GENERATING` responses, it transitions automatically to `SlidesReviewStep`.
3. `GenerationStepIndicator` shows four steps. "Slides" is the active step during `SLIDES_GENERATING`; "Review slides" is the active step during `SLIDES_REVIEW`.
4. `SlidesReviewStep` renders all 8 stub slides grouped by topic, with topic group headers showing the topic title and slide count.
5. Clicking a slide card in the left panel sets it as active and loads it in the right-panel `SlideDetailEditor`.
6. The `SlideDetailEditor` shows all read-only fields and editable fields correctly. Editing a title or learning point marks the slide card with an "Edited" indicator.
7. `SlideNavigation` "Previous" and "Next" buttons move between slides. Arrow keys navigate when focus is in the right panel. Buttons disable at the first and last slide.
8. Clicking "Approve slide plan" shows a confirmation dialog and, on confirm, sends only the edited slides in the `edits` array (unmodified slides are not included).
9. After approval (stub returns 200), the shell shows: "Slide plan approved. Content generation is beginning — this feature is coming in the next stage."
10. Clicking "Reject and redesign", filling rejection notes, and confirming calls `rejectSlideBlueprintStub` and transitions the shell back to `SlidesGeneratingStep` with `generationCount: 2` visible.
11. Navigating to `/generate?blueprintId=bp_stub_001&slideBlueprintId=sb_stub_001` directly resumes from `SlidesGeneratingStep` without showing any earlier step.
12. Polling stops when `document.visibilityState === "hidden"` and resumes when the tab becomes visible.
13. A stub response with `status: "FAILED"` in `SlidesGeneratingStep` shows the failure message and a retry button.
14. No TypeScript errors. No `any` types. Strict mode passes. No imports from `src/template-system/`.
