# IT2 Matching - Interaction Template Specification

## 1. Template Identity

```yaml
templateId: IT2
templateName: Matching
version: 1
category: Interaction
description: Pairs associated concepts, terms, definitions, or classifications. It renders two columns (Keys on the left, Values on the right) and lets the learner link them interactively.
```

---

## 2. Educational Purpose

* **Primary Use Cases**: Term-to-definition matching, hazard-control association, concept classification matching, step-to-tool pairing.
* **Supported Interaction Types**:
  - Match Activity (linking items in column A to items in column B)
  - Concept Matching (pairing structural categories to styling categories)

---

## 3. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Symmetrical columns collapse into a vertical arrangement, or switch to a sequential tap-selection model (e.g. tap a Key item, then tap its matching Value item).
  - Items list displays as full-width cards stacked vertically.
  - Spacing: 16px margins, 12px gaps.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Two parallel columns displayed side-by-side (Keys on the left, randomized Values on the right).
  - Space between columns features visual connection lines, coordinates, or matching slot inputs.
  - Maximum content container width capped at `1440px`.
  - Spacing: 32px margins, 48px to 64px space between columns.

---

## 4. Supported Themes

* **Theme Independence**: Symmetrical layouts remain locked. Column spacing and matching item nodes remain structurally identical.
* **Theme Token Usage**: Themes define solid card backgrounds, selected border outlines, connector line colors, and active highlight variables.
  - `--color-bg-primary`: Slide background color
  - `--color-bg-card`: Match card background fill
  - `--color-border-card`: Card outline border style
  - `--color-brand-primary`: Active item selection outline and line connector color
  - `--color-success`: Correct pairing feedback outline/connector color
  - `--color-error`: Incorrect pairing feedback outline/connector color

---

## 5. Interaction Containers

```text
IT2 Interaction Container
├─ Question Container (Heading instruction text)
├─ Symmetrical Matching Columns Grid
│  ├─ Left Column (Keys List)
│  │  ├─ Key Item Node 1 (Label text, connection hook)
│  │  └─ Key Item Node N (Label text, connection hook)
│  └─ Right Column (Randomized Values List)
│     ├─ Value Item Node 1 (Label text, connection hook)
│     └─ Value Item Node N (Label text, connection hook)
├─ Connector Overlay (Visual SVG layer displaying matching lines)
├─ Action Container (Submit / Reset buttons)
└─ Feedback Container (Success / Error explanatory block)
```

---

## 6. Placeholder Definitions

```yaml
PH_QUESTION:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 150
  validationRules: "Plain text instruction prompt."

PH_PAIRS:
  type: array
  required: true
  minItems: 2
  maxItems: 4
  itemProperties:
    pairId:
      type: string
      required: true
    keyText:
      type: text
      required: true
      maxChars: 80
    valueText:
      type: text
      required: true
      maxChars: 120

PH_FEEDBACK_SUCCESS:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 250

PH_FEEDBACK_FAIL:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 250
```

---

## 7. Portrait Layout Specification

* **Component Arrangement**:
  - Vertical stack (`flex flex-col items-stretch`).
  - To accommodate narrow viewports, the columns stack vertically or use a sequence tap model:
    - User taps a "Key" button from the top group, then taps the correct "Value" button from the bottom group.
    - Successful taps create paired cards with border highlights.
* **Alignment**: Text within item buttons is left-aligned.
* **Spacing**:
  - Slide margin padding: 16px.
  - Gap between nodes: 10px.
* **Interaction Flow**: Tapping a key highlights it. Tapping a value completes the local pair, showing a visual badge linking them.

---

## 8. Landscape Layout Specification

* **Component Arrangement**:
  - Title sits at the top.
  - Symmetrical two-column split (`grid grid-cols-[1fr_auto_1fr]` or `flex justify-between items-stretch`).
  - Left column holds Keys, Right column holds randomized Values.
  - An SVG coordinate layer overlay is mounted between the columns to render SVG connection lines.
  - Bounded content width capped at `1440px`.
* **Alignment**: Cards align to the top. Interactive hook dots reside on card edges (right edge for keys, left edge for values).
* **Spacing**:
  - Slide margin padding: 32px.
  - Column gap: 48px.
* **Interaction Flow**: Learner drags from a Left Key's hook dot to a Right Value's hook dot, drawing an SVG path.

---

## 9. Responsive Scaling Rules

* **Instruction Title Font**:
  - Sizing: `font-size: clamp(1.1rem, 3vw, 1.5rem)`
* **Match Card Node Font**:
  - Sizing: `font-size: clamp(0.85rem, 2vw, 1.05rem)`
  - Wrapping: Forced wrapping on word boundary. Card height resizes dynamically.
* **SVG Line Thickness**:
  - Scales dynamically: `stroke-width: clamp(2px, 0.4vw, 4px)`.

---

## 10. Interaction State Architecture

```text
[Unmatched] ──(Select Key)──> [Key Selected] ──(Select Value)──> [Matched State]
                                                                        │
                                                                  (Tap Submit)
                                                                        │
                                                                        ▼
                                                                  [Submitted]
                                                                        │
                                                      ┌─────────────────┴─────────────────┐
                                                      ▼                                   ▼
                                               [Correct Match]                     [Incorrect Match]
```

* **Unmatched**: No pairs created.
* **Key Selected**: A Key item is highlighted. Awaiting Value selection.
* **Matched State**: All pairs created. Submit button is active. SVG lines display active colors.
* **Submitted**: Matches evaluated against `pairId` mappings.
* **Correct Match**: All pairs match. Connectors show success colors (`--color-success`).
* **Incorrect Match**: One or more mismatch. Connectors show error colors (`--color-error`), identifying the failed paths.

---

## 11. Feedback Architecture

* **Success Feedback**: Renders `PH_FEEDBACK_SUCCESS` using success colors.
* **Corrective Feedback**: Renders `PH_FEEDBACK_FAIL` with error highlights, indicating which keys were paired incorrectly.

---

## 12. Accessibility Specification

* **Focus Order**:
  1. Instruction Title
  2. Left Keys (tab sequentially 1-N)
  3. Right Values (tab sequentially 1-N)
* **Keyboard Navigation**:
  - Uses `Tab` to focus. Pressing `Space`/`Enter` on a Key selects it, then tabbing to a Value and pressing `Space`/`Enter` establishes the keyboard match link (drawing the line automatically).
* **Screen Reader Expectations**:
  - Keys and Values list use `role="list"`.
  - Matched links are announced via `aria-describedby` describing which key is linked to which value.
* **Touch Targets**: Bounding boxes for card nodes and connection hooks must exceed `44px x 44px`.

---

## 13. Translation Specification

* **RTL Behavior**:
  - Columns swap: Keys display on the right, Values display on the left.
  - SVG connection lines are mirrored and anchor positions shift.
  - Text reads right-to-left and aligns right.
* **LTR Behavior**: Default LTR layout (Keys Left, Values Right).
* **Text Expansion Handling**: Card layouts allocate 30% width buffers. Cards grow vertically if translated strings expand.

---

## 14. Validation Rules

* **Question Required**: `PH_QUESTION` must contain non-empty string.
* **Option Count Validation**: Match list must contain between 2 and 4 pairing sets. Compilation fails if < 2 or > 4 pairs are configured.
* **Unique Mapping**: Pair mappings must be unique (no duplicate targets).

---

## 15. Analytics Metadata

* **Attempt Count**: Integer tracking submission attempts.
* **Success Status**: Boolean tracking correct completion.
* **Incorrect Links Mapped**: Array of pairing IDs that failed validation.
* **Time Spent**: Float tracking duration in seconds.

---

## 16. Viewer Metadata

* **Preview Requirements**: Render matching states (unlinked, matching in-progress, submitted result lines).
* **Sample Data Requirements**: Test dataset representing 3 matching pairs.
* **Theme Preview Support**: Checked against Dark Matte and Light Clean configurations.

---

## 17. Player Metadata

* **Runtime Requirements**: Engine tracks active matching pairs in a state map.
* **State Persistence**: Preserve pairing map coordinate positions if learner leaves and returns.
* **Retry Behavior**: Reset pairing maps and clear SVG overlays.

---

## 18. JSON Schema Blueprint

```json
{
  "templateId": "IT2",
  "version": "1.0.0",
  "question": "Pair the slide concept area to its corresponding description.",
  "pairs": [
    {
      "id": "pair-1",
      "key": "Template Structure",
      "value": "Defines layout grids and container coordinates."
    },
    {
      "id": "pair-2",
      "key": "Visual Theme",
      "value": "Defines background colors, border styles, and font families."
    },
    {
      "id": "pair-3",
      "key": "Scenario Library",
      "value": "Maps educational structures to visual layout templates."
    }
  ],
  "feedback": {
    "success": "Correct! You successfully paired all EuclidPro architecture concepts.",
    "fail": "Incorrect. Check the roles of Template Structure and Visual Themes."
  }
}
```
