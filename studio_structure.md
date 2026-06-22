Here is the comprehensive architectural and functional review of the EuclidPro Studio Page. This documentation serves as a complete context of the page's components, lifecycle, API contracts, theme rendering engine, and polling mechanisms.

---

# EuclidPro Studio: Comprehensive Page & Component Architecture Review

The **Studio Page** (`frontend/app/studio/page.tsx`) serves as the primary dashboard and generation wizard for creating and refining educational modules, curriculum blueprints, and visual slide layouts using EuclidPro's V2 AI Architect.

---

## 1. Core Lifecycle & Wizard States (`genStage`)

The page guides the user through four distinct phases, governed by the `genStage` state variable:

1.  **`templates` (Template selection/scaffolding)**:
    *   **Intent**: Allows the user to select from course templates (e.g., standard microlearning, compliance course, workshop) and view direct mockup rendering previews.
    *   **Entrance Animation**: Managed via `introStage` state (`animating` $\rightarrow$ `interactive` $\rightarrow$ `exiting-cards` $\rightarrow$ `exiting-rect` $\rightarrow$ `exiting-bg` $\rightarrow$ `complete`). Clicking a template triggers card exits and shrinks the CRT bezel container before revealing the workspace.
2.  **`details` (V2 Course Details Form)**:
    *   **Intent**: Collects detailed specs (Course name, target audience, industry, jurisdiction, operational area, complexity level, training objectives, and reference materials) for the curriculum.
    *   **UI Elements**: Renders the `IntakeFormStep` (V1) or the expanded `Course Specifications V2` form.
3.  **`modules` (Curriculum Review and Topic Structuring)**:
    *   **Intent**: Reviews the generated course outline and topics (e.g., in-scope/out-of-scope boundaries, assumptions, terminology guidelines, and associated competencies/regulations).
    *   **UI Elements**: Users can select and modify individual sub-modules inline. Title, objective, purpose, duration, priority, and coverage tags can be customized on a per-submodule basis.
4.  **`slides` (Visual Slide Blueprint Review)**:
    *   **Intent**: Previews the generated slide blueprints within a simulated device frame.
    *   **UI Elements**: Supports horizontal slide navigation, inline specification edits, and localized slide deletions. Previews are scale-fitted to simulated Mobile, Tablet, or Desktop viewports.

---

## 2. Simulated Bezel Viewport & Visual Theme System

The design system maps dynamic tailwind color states and CSS custom properties inside a simulated device bezel wrapper:

### CSS Variable Injection
The theme tokens are resolved at runtime and injected into the device bezel container via React `CSSProperties`:
*   `--BACKGROUND_PRIMARY`: Transparent (so background artifact layers can render behind slide content).
*   `--BACKGROUND_SECONDARY`: Resolved contrast-safe background.
*   `--BACKGROUND_CARD`: Semi-transparent white/black for glass effects, or solid cards based on the selected theme preset.
*   `--TEXT_PRIMARY` / `--TEXT_SECONDARY`: High-contrast headings and body colors.
*   `--BORDER_PRIMARY` / `--BORDER_CARD`: Accent borders.
*   `--ACCENT_PRIMARY` / `--ACCENT_SECONDARY`: Highlight buttons and badge colors.

### Device Bezels (`viewportSize`)
*   **Mobile (375px $\times$ 812px)**: Simulated phone mockup with a top notch (housing speaker/camera dots) and a bottom Home Indicator bar. Sized using a calculated scale:
    $$\text{scale} = \min\left(\frac{\text{containerWidth} - 24}{427}, \frac{\text{containerHeight} - 24}{900}\right)$$
*   **Tablet (1024px $\times$ 768px)**: Standard horizontal tablet mockup with speaker bezel and camera dot.
*   **Desktop PC (1280px $\times$ 720px)**: Desktop monitor outline complete with physical stand base and back neck.

### Template & Interaction Renderers
When rendering previews, template IDs are mapped to specific component renderers:
*   **T1 (Single Focus)**: `T1SingleFocusRenderer` (Main title, body, and decorative icon focus).
*   **T2 (List)**: `T2ListRenderer` (Introductory block with bulleted topic cards).
*   **T3 (Comparison)**: `T3ComparisonRenderer` (Side-by-side comparative layout with optional visual artifacts).
*   **T4 (Process)**: `T4ProcessRenderer` (Sequential numbered progress timeline).
*   **T5 (Visual Focus)**: `T5VisualFocusRenderer` (Media asset side-focus with accompanying narrative text).
*   **T6 (Application)**: `T6ApplicationRenderer` (Quotations, citations, and critical commentary cards).
*   **IT1 (Selection)**: `IT1SelectionRenderer` (Multiple choice selection question with inline feedback blocks).
*   **IT2 (Matching)**: `IT2MatchingRenderer` (Interactive drag/match pair connector preview).
*   **IT3 (Ordering)**: `IT3OrderingRenderer` (Order sequencing checklist).
*   **IT4 (Scenario Decision)**: `IT4ScenarioDecisionRenderer` (Branching situational path selector).

---

## 3. Core API Connections & Contracts

All external communication goes through the client-side fetch clients:

### Module Blueprint Fabrication (`fabrication-api.ts`)
*   `submitFabricationRequest(input: IntakeFormInput)`: 
    *   **Method**: `POST /v1/module-orchestrator/blueprints`
    *   **Payload**: `IntakeFormInput` (title, audience, industry, jurisdiction, operational area, complexityLevel, creatorInstructions, referenceMaterial).
    *   **Returns**: Blueprint metadata with status `CURRICULUM_GENERATING`. Saves request state in sessionStorage prefixed with `euclid_fab_req_`.
*   `getFabricationRequest(requestId: string)`:
    *   **Method**: `GET /v1/module-orchestrator/blueprints/:requestId`
    *   **Returns**: Current fabrication details and status (`CURRICULUM_REVIEW` when processing completes).
*   `approveCurriculum(requestId, edits)`:
    *   **Method**: `POST` (Stubbed)
    *   **Payload**: SubModuleEdit array. Saves local overrides to the curriculum node.

### Slide Blueprint Orchestration (`slide-orchestrator-api.ts`)
*   `initiateSlideBlueprintGeneration(moduleBlueprintId: string)`:
    *   **Method**: `POST /v1/slide-orchestrator/blueprints`
    *   **Returns**: Slide blueprint wrapper with status `GENERATING`.
*   `getSlideBlueprintDetail(slideBlueprintId: string)`:
    *   **Method**: `GET /v1/slide-orchestrator/blueprints/:slideBlueprintId`
    *   **Returns**: Slide blueprint item arrays (`SlideBlueprintItem[]`) and active generation statuses.
*   `approveSlideBlueprintStub(slideBlueprintId, edits)`:
    *   **Method**: `POST /v1/slide-orchestrator/blueprints/:slideBlueprintId/approve`
    *   **Payload**: Overwritten titles, learningPoints, and intents. Transitions state to `APPROVED`.
*   `rejectSlideBlueprintStub(slideBlueprintId, rejectionNotes)`:
    *   **Method**: `POST /v1/slide-orchestrator/blueprints/:slideBlueprintId/reject`
    *   **Payload**: `{ rejectionNotes }`. Increments the `generationCount` and restarts polling with a brand new `GENERATING` status. Max rerolls capped at 5.

---

## 4. Polling & Resiliency Mechanisms

Generating AI content is asynchronous and could take several minutes. Studio uses highly resilient polling schemas for both Curriculum and Slide generation:

1.  **Visibility API checks**:
    Both polling loops check `document.visibilityState === "visible"` (or `isTabVisible()`) before sending a server tick. If a tab is blurred or running in a minimized window, polling pauses to save bandwidth and API computation.
2.  **Adaptive Status Transitions**:
    *   **`CURRICULUM_GENERATING`**: Regulated on a 3-second cycle using `backoffRef.current`.
    *   **`WAITING_FOR_PROVIDER`**: If the third-party LLM provider times out or throttles requests, the page transitions to a warning state and pauses aggressive fast-ticks to prevent server overload.
    *   **`FAILED`**: Clears the interval, outputs error blocks, and gives the user a pre-populated "Edit Specs and Retry" CTA. Credits are marked as refunded.
    *   **`GENERATING` (Slides)**: Monitored on a 3-second polling interval with a 10-minute master timeout boundary (`SLIDE_GENERATION_TIMEOUT_MS = 600_000`). If exceeded, it sets status to `FAILED` and raises a toast notification.

---

## 5. Child Component Breakdown

The `frontend/src/components/studio` folder contains highly focused atomic controls:

*   **`IntakeFormStep.tsx`**: Renders input controls for V1 specifications. Evaluates character limits, matches target jurisdiction selections, and coordinates with `CreditEstimatePanel`.
*   **`CreditEstimatePanel.tsx`**: Evaluates how many sub-modules are going to be fabricated (based on target custom duration where 1 sub-module is created per 7-8 minutes of content). It checks current user balances to ensure they have sufficient credits before allowing submission.
*   **`GeneratingStep.tsx`**: A loading layout that updates progress checkpoints based on elapsed time to guide users through the pipeline stages (Analyzing $\rightarrow$ Structuring $\rightarrow$ Applying $\rightarrow$ Preparing). Offers a retry interface on failure.
*   **`CurriculumReviewStep.tsx`**: Facilitates the Gate G1 review step. It displays distinct regulatory references as tags and summarizes sub-modules and durations.
*   **`SubModuleCard.tsx`**: A single topic expander enabling inline textual overrides of sub-module properties.
*   **`CurriculumApproveBar.tsx`**: A sticky action dock enabling users to approve the structured curriculum or trigger redrafts.
*   **`CurriculumRejectForm.tsx`**: A slide-over panel that gathers rejection notes for redrafting when users trigger curriculum G1 redrafts.