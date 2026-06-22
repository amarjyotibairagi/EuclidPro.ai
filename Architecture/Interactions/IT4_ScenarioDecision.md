# IT4 Scenario Decision - Interaction Template Specification

## 1. Template Identity

```yaml
templateId: IT4
templateName: ScenarioDecision
version: 1
category: Interaction
description: Presents a situational narrative prompt requiring branching choices. Learners select a path to see the action's immediate outcome, evaluating critical decision-making.
```

---

## 2. Educational Purpose

* **Primary Use Cases**: Branching situational decision questions, compliance risk scenarios, leadership decision exercises, safety escalation judgment.
* **Supported Interaction Types**:
  - Scenario Decision (choosing paths based on context)
  - Situational Judgement (ranking or selecting responses to situations)

---

## 3. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Component flow stacks vertically (`flex-col`).
  - Narrative card sits at the top, followed by the choice button group stacked vertically.
  - Spacing: 16px margins, 12px gaps.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Split asymmetrical layout.
  - Left panel displays the rich narrative prompt (with optional graphic).
  - Right panel displays the interactive choice options stack.
  - Maximum content container width capped at `1440px`.
  - Spacing: 32px margins, 24px panel gap.

---

## 4. Supported Themes

* **Theme Independence**: Branching layout geometry and choice node constraints are locked. Theme controls choice card borders, hover fills, outcome box colors, and typography variables.
* **Theme Token Usage**:
  - `--color-bg-primary`: Slide background color
  - `--color-bg-card`: Narrative context container background fill
  - `--color-bg-choice`: Choice button background fill
  - `--color-border-choice`: Choice outline border style
  - `--color-brand-primary`: Selected option highlight color
  - `--color-success`: Positive outcome highlights
  - `--color-error`: Negative outcome highlights

---

## 5. Interaction Containers

```text
IT4 Interaction Container
├─ Scenario Header Container (Metadata tag / category indicator)
├─ Split Layout Workspace (Horizontal/Vertical)
│  ├─ Left Panel (Scenario Context Narrative & Optional Image)
│  └─ Right Panel (Choices list stack)
│     ├─ Choice Card Node 1 (Label text, path selection hook)
│     ├─ Choice Card Node 2 (Label text, path selection hook)
│     └─ Choice Card Node N (Label text, path selection hook)
├─ Action Container (Submit / Path Selection triggers)
└─ Outcome Panel overlay (Reveals outcome explanation upon selection)
```

---

## 6. Placeholder Definitions

```yaml
PH_CONTEXT:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 400
  validationRules: "Rich situational text prompt outlining the scenario."

PH_MEDIA:
  type: media
  required: false
  multipleAllowed: false
  supportedTypes: ["image/jpeg", "image/png", "image/svg+xml"]

PH_CHOICES:
  type: array
  required: true
  minItems: 2
  maxItems: 3
  itemProperties:
    choiceId:
      type: string
      required: true
    choiceText:
      type: text
      required: true
      maxChars: 120
    outcomeText:
      type: text
      required: true
      maxChars: 250
    isOptimal:
      type: boolean
      required: true
```

---

## 7. Portrait Layout Specification

* **Component Arrangement**:
  - Structured vertically (`flex flex-col items-stretch justify-start`).
  - Order: Title -> Context Narrative -> Choice Nodes Stack -> Outcome Panel.
* **Alignment**: Text aligns left. Choices span full container width.
* **Spacing**:
  - Slide margin padding: 16px.
  - Choice gap: 12px.
* **Interaction Flow**: Tapping a choice node selects it and reveals the outcome panel immediately below the choices.

---

## 8. Landscape Layout Specification

* **Component Arrangement**:
  - Title sits at the top.
  - Side-by-side asymmetrical panels (`grid grid-cols-[1.2fr_1fr]` or `flex justify-between items-stretch gap-6`).
  - Left panel holds the scenario context narrative and optional image.
  - Right panel holds the choices buttons stacked vertically.
  - Bounded content width capped at `1440px`.
* **Alignment**: Top alignment. Outcome text appears as an overlay inside the Right Panel or wraps below.
* **Spacing**:
  - Slide margin padding: 32px.
  - Panel gap: 24px.
* **Interaction Flow**: Selection highlights the active choice and displays the outcome text inside a highlighted card container.

---

## 9. Responsive Scaling Rules

* **Scenario Context Font**:
  - Sizing: `font-size: clamp(0.85rem, 2vw, 1.05rem)`
* **Choice Button Font**:
  - Sizing: `font-size: clamp(0.8rem, 1.8vw, 1rem)`
  - Wrapping: Forced word-wrapping inside cards.
* **Outcome Panel Font**:
  - Sizing: `font-size: clamp(0.8rem, 1.8vw, 0.95rem)`.

---

## 10. Interaction State Architecture

```text
[Initial Scenario] ──(Tap Choice)──> [Selected Choice] ──(Confirm Choice)──> [Path Locked]
                                                                                   │
                                                                 ┌─────────────────┴─────────────────┐
                                                                 ▼                                   ▼
                                                          [Optimal Path]                      [Suboptimal Path]
```

* **Initial Scenario**: Context narrative displayed. Choice nodes active.
* **Selected Choice**: A choice card is highlighted. Awaiting confirmation.
* **Path Locked**: Answer submitted. Action outcome is revealed.
* **Optimal Path**: Chosen item has `isOptimal: true`. Displays success theme and positive outcome text.
* **Suboptimal Path**: Chosen item has `isOptimal: false`. Displays error theme and corrective outcome text.

---

## 11. Feedback Architecture

* **Success Feedback**: Optimal path selection renders `outcomeText` inside a card using `--color-success` highlights.
* **Corrective Feedback**: Suboptimal path selection renders `outcomeText` inside a card using `--color-error` highlights.

---

## 12. Accessibility Specification

* **Focus Order**:
  1. Title & Scenario Context
  2. Choice Cards list (tab sequentially through buttons 1-3)
  3. Action buttons (Confirm / Reset)
  4. Outcome Panel (focused dynamically when revealed)
* **Keyboard Navigation**:
  - Focus choices using `Tab`. Pressing `Space`/`Enter` selects a choice and locks the path, announcing the outcome.
* **Screen Reader Expectations**:
  - Choices container uses `role="radiogroup"` with `aria-label="Scenario choices"`.
  - Selected state is announced via `aria-checked="true"`.
  - Outcome panel uses `role="region"`, `aria-live="assertive"` to announce path results immediately.
* **Touch Targets**: Choice cards must be at least `44px x 44px`.

---

## 13. Translation Specification

* **RTL Behavior**:
  - Panel layout mirrors: Context narrative displays on the right, choices stack on the left.
  - Text reads right-to-left and aligns right.
* **LTR Behavior**: Default LTR layout (Context Left, Choices Right).
* **Text Expansion Handling**: Grid columns use 30% spacing buffers. Choice boxes grow vertically to contain expanded localized text.

---

## 14. Validation Rules

* **Question Required**: `PH_CONTEXT` must contain non-empty string.
* **Option Count Validation**: Choices list must contain between 2 and 3 items. Compile fails if list contains < 2 or > 3 choices.
* **Path Definition**: At least one choice must be marked `isOptimal: true`.

---

## 15. Analytics Metadata

* **Selected Choice ID**: String identifying the path selected.
* **Success Status**: Boolean tracking if selected choice was optimal.
* **Attempt Count**: Integer tracking submission attempts.
* **Time Spent**: Float tracking duration in seconds.

---

## 16. Viewer Metadata

* **Preview Requirements**: Render states (scenario overview, choice highlighted, optimal/suboptimal outcome reveal).
* **Sample Data Requirements**: Test dataset representing 3 choices.
* **Theme Preview Support**: Checked against Dark Matte and Light Clean configurations.

---

## 17. Player Metadata

* **Runtime Requirements**: Engine tracks choice selection state.
* **State Persistence**: Persist path selection state if learner leaves slide and returns.
* **Retry Behavior**: If allowed, reset selected path and hide outcome panel overlays.

---

## 18. JSON Schema Blueprint

```json
{
  "templateId": "IT4",
  "version": "1.0.0",
  "context": "A learner reports that simulated viewports clip when global themes are toggled. You need to identify the architectural issue.",
  "choices": [
    {
      "id": "choice-1",
      "text": "Refactor isDark inside getDeviceFrameWrapper to map to templateTheme.",
      "outcomeText": "Optimal choice! Decoupling viewport elements from the UI theme prevents container bleeding.",
      "isOptimal": true
    },
    {
      "id": "choice-2",
      "text": "Manually force inline style overrides inside the template case modules.",
      "outcomeText": "Suboptimal choice. Overrides pollute styling separation and break theme swapping.",
      "isOptimal": false
    },
    {
      "id": "choice-3",
      "text": "Add scroll-y overlays on the outer studio main body container.",
      "outcomeText": "Suboptimal choice. Adding scrollbars violates locked viewport parameters.",
      "isOptimal": false
    }
  ]
}
```
