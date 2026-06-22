# IT1 Selection - Interaction Template Specification

## 1. Template Identity

```yaml
templateId: IT1
templateName: Selection
version: 1
category: Interaction
description: Presents a single question prompt followed by a list of multiple choice or multi-select options. Validates user recall through interactive select inputs.
```

---

## 2. Educational Purpose

* **Primary Use Cases**: Fact recall checking, policy compliance checks, concept recognition, safety rule validation.
* **Supported Interaction Types**:
  - Multiple Choice (single option select)
  - Multi-select (multiple correct options select)
  - True/False (binary option select)

---

## 3. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Component flow stacks vertically (`flex-col`).
  - Options list buttons render sequentially downwards. Each button occupies full container width.
  - Spacing: 16px container margins, 10px gaps between option items.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Question sits at the top.
  - Options arrange into either a single horizontal row or a two-column side-by-side grid, depending on character length.
  - Maximum content container width capped at `1440px`.
  - Spacing: 32px margins, 16px grid gaps.

---

## 4. Supported Themes

* **Theme Independence**: Symmetrical list structures and interactive flow remain unchanged regardless of theme.
* **Theme Token Usage**: Themes define solid button fills, hover highlight states, selected outlines, correct/incorrect feedback colors, and typography variables.
  - `--color-bg-primary`: Slide background color
  - `--color-bg-option`: Unselected option button background fill
  - `--color-border-option`: Option button border outline
  - `--color-brand-primary`: Selected state highlight color (e.g. Teal or Gold outline)
  - `--color-success`: Correct submission color
  - `--color-error`: Incorrect submission color

---

## 5. Interaction Containers

```text
IT1 Interaction Container
├─ Question Container (Heading text prompt)
├─ Options Container (Vertical list or horizontal grid of choice nodes)
│  ├─ Option Node 1 (Check/Radio badge indicator, Label text)
│  ├─ Option Node 2 (Check/Radio badge indicator, Label text)
│  └─ Option Node N (Check/Radio badge indicator, Label text)
├─ Action Container (Submit / Reset buttons)
└─ Feedback Container (Success / Error / Explanatory block)
```

---

## 6. Placeholder Definitions

```yaml
PH_QUESTION:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 150
  validationRules: "Plain text question statement."

PH_OPTIONS:
  type: array
  required: true
  minItems: 2
  maxItems: 5
  itemProperties:
    optionId:
      type: string
      required: true
    optionText:
      type: text
      required: true
      maxChars: 100
    isCorrect:
      type: boolean
      required: true

PH_FEEDBACK_SUCCESS:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 250
  validationRules: "Message displayed upon correct selection."

PH_FEEDBACK_FAIL:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 250
  validationRules: "Message displayed upon incorrect selection."
```

---

## 7. Portrait Layout Specification

* **Component Arrangement**:
  - Vertical stack (`flex flex-col items-stretch justify-start`).
  - Order: Question -> Options List -> Submit Action -> Feedback.
* **Alignment**: Left-aligned question text. Options buttons expand to full width and center text.
* **Spacing**:
  - Slide margin padding: 16px.
  - Option gaps: 10px.
* **Interaction Flow**: User taps an option to select, activating selection outline state. Tapping "Submit" triggers feedback.

---

## 8. Landscape Layout Specification

* **Component Arrangement**:
  - Symmetrical grid block (`flex flex-col items-center justify-center`).
  - Options list wraps into a double-column grid (`grid grid-cols-2 gap-4`) for 4-5 options, or a single row for short True/False choices.
  - Bounded content width capped at `1440px`.
* **Alignment**: Question centered. Option buttons align text to left margin or center depending on brand variables.
* **Spacing**:
  - Slide margin padding: 32px.
  - Grid cell gap: 16px to 24px.
* **Interaction Flow**: Selecting choices displays outline highlights. Submit triggers a slide-up animation for the Feedback Container.

---

## 9. Responsive Scaling Rules

* **Question Font**:
  - Sizing: `font-size: clamp(1.1rem, 3vw, 1.5rem)`
* **Option Button Font**:
  - Sizing: `font-size: clamp(0.9rem, 2.2vw, 1.1rem)`
  - Wrapping: Text wraps inside options. Dynamic option heights scale to fit expanded translations.
* **Feedback Body Font**:
  - Sizing: `font-size: clamp(0.8rem, 2vw, 1rem)`

---

## 10. Interaction State Architecture

```text
[Initial] ──(Tap Option)──> [Selected] ──(Tap Submit)──> [Submitted]
                                                              │
                                            ┌─────────────────┴─────────────────┐
                                            ▼                                   ▼
                                     [Correct State]                    [Incorrect State]
                                            │                                   │
                                            └─────────────────┬─────────────────┘
                                                              ▼
                                                       [Review Mode]
```

* **Initial**: No choices selected. Submit button is disabled.
* **Selected**: Option(s) selected. Submit button active. Selected nodes display highlight border.
* **Submitted**: Selection locked. Evaluates answer correctness.
* **Correct**: Selected matches `isCorrect` configuration. Displays success colors and feedback text.
* **Incorrect**: Selection mismatch. Displays error colors and corrective feedback text.
* **Review**: Locked review mode. Displays checkmarks on correct options and crossmarks on incorrect options.

---

## 11. Feedback Architecture

* **Success Feedback**: Triggered on correct choice. Card uses `--color-success` highlights and displays `PH_FEEDBACK_SUCCESS`.
* **Corrective Feedback**: Triggered on incorrect choice. Card uses `--color-error` highlights and displays `PH_FEEDBACK_FAIL`.
* **Explanatory Feedback**: Appended text providing context on *why* the option was correct.

---

## 12. Accessibility Specification

* **Focus Order**:
  1. Question Heading
  2. Options list items (Tab sequentially through buttons 1-N)
  3. Action buttons (Submit / Retry)
  4. Feedback Container (focused automatically after submission)
* **Keyboard Navigation**:
  - Uses `Tab` to navigate, `Space` or `Enter` to toggle selection or click buttons. Arrow keys navigate options list if `role="radiogroup"`.
* **Screen Reader Expectations**:
  - Options container uses `role="radiogroup"` (single selection) or `role="group"` (multi-select).
  - Selected states are announced via `aria-checked="true"`.
* **Touch Targets**: Minimum bounding box of `44px x 44px` on options buttons.

---

## 13. Translation Specification

* **RTL Behavior**: Mirroring of choice indicators (radio circle or checkbox aligns to the right side of the option button). Text aligns right (`text-right`) and reads right-to-left.
* **LTR Behavior**: Default LTR flow (Checkbox/Radio Left, Text Left).
* **Text Expansion Handling**: Button height scales dynamically. Flex grids wrap options to new rows automatically if text bounds exceed limits.

---

## 14. Validation Rules

* **Question Required**: `PH_QUESTION` must contain non-empty string.
* **Option Count Validation**: List must contain between 2 and 5 items. Compilation fails if < 2 or > 5 items exist.
* **Selection Correctness**: At least one option must have `isCorrect: true`.

---

## 15. Analytics Metadata

* **Attempt Count**: Integer tracking the number of submission attempts.
* **Success Status**: Boolean tracking if final submission was correct.
* **Time Spent**: Float tracking duration in seconds from mount to submit.
* **Retry Count**: Integer tracking resets.

---

## 16. Viewer Metadata

* **Preview Requirements**: Render state mockups in both unselected and submitted (correct/incorrect) visual modes.
* **Sample Data Requirements**: Test dataset representing 4 choices (e.g. 1 correct, 3 incorrect).
* **Preview Capabilities**: Switch between mobile and PC simulators inside the viewer.

---

## 17. Player Metadata

* **Runtime Requirements**: Engine must track active selected option array.
* **State Persistence**: Persist selected states if learner leaves the slide and returns.
* **Retry Behavior**: If allowed, reset selected options and re-enable submit actions.

---

## 18. JSON Schema Blueprint

```json
{
  "templateId": "IT1",
  "version": "1.0.0",
  "question": "Which visual property controls layout structure in EuclidPro?",
  "options": [
    {
      "id": "opt-1",
      "text": "Template Structure",
      "isCorrect": true
    },
    {
      "id": "opt-2",
      "text": "Visual Theme",
      "isCorrect": false
    },
    {
      "id": "opt-3",
      "text": "SCORM Package",
      "isCorrect": false
    }
  ],
  "feedback": {
    "success": "Correct! Template structure defines grids and layout parameters.",
    "fail": "Incorrect. Visual themes only control colors, borders, and typography."
  }
}
```
