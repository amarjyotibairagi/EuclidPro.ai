# IT3 Ordering - Interaction Template Specification

## 1. Template Identity

```yaml
templateId: IT3
templateName: Ordering
version: 1
category: Interaction
description: Validates procedural sequence knowledge. Renders a list of randomized steps or actions that the learner must reorder chronologically using drag-and-drop or sequential selection.
```

---

## 2. Educational Purpose

* **Primary Use Cases**: Sequential procedure ordering, chronological emergency procedures, workflow task ordering, lifecycle assembly steps.
* **Supported Interaction Types**:
  - Sequence Activity (reordering procedural steps)
  - Procedure Ordering (arranging workflow priorities)

---

## 3. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Sequence items stack vertically (`flex-col`).
  - Drag handlers or sequential numeric buttons display beside each card.
  - Spacing: 16px margins, 12px gaps.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Sequence items stack vertically in a clean single column list, or horizontally in a flow row depending on space.
  - Maximum content container width capped at `1440px`.
  - Spacing: 32px margins, 16px list item gaps.

---

## 4. Supported Themes

* **Theme Independence**: Step list geometry remains structurally unchanged regardless of theme.
* **Theme Token Usage**: Themes define card background fills, drag element grab highlights, list order number badges, active drop targets, and submit highlights.
  - `--color-bg-primary`: Slide background color
  - `--color-bg-card`: Item card background fill
  - `--color-border-card`: Card border outline style
  - `--color-brand-primary`: Dragged item focus highlight and drop indicator color
  - `--color-success`: Correct submission color
  - `--color-error`: Incorrect submission color

---

## 5. Interaction Containers

```text
IT3 Interaction Container
├─ Question Container (Heading instruction text)
├─ Reorderable List Container (Holding randomized steps)
│  ├─ Reorderable Item Card 1 (Drag handle, Order badge, Title text)
│  ├─ Reorderable Item Card 2 (Drag handle, Order badge, Title text)
│  └─ Reorderable Item Card N (Drag handle, Order badge, Title text)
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

PH_ITEMS:
  type: array
  required: true
  minItems: 3
  maxItems: 6
  itemProperties:
    itemId:
      type: string
      required: true
    itemText:
      type: text
      required: true
      maxChars: 100
    correctOrderIndex:
      type: integer
      required: true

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
  - Vertical list layout (`flex flex-col items-stretch justify-start`).
  - Order: Category -> Question -> Reorderable List -> Submit Button.
* **Alignment**: Card text left-aligned, drag handles positioned consistently on the right edge of each item card.
* **Spacing**:
  - Slide margin padding: 16px.
  - Item gaps: 12px.
* **Interaction Flow**: Learner touches and drags an item's handle to shift its position vertically. Active node displays border shadows.

---

## 8. Landscape Layout Specification

* **Component Arrangement**:
  - Title sits at the top.
  - Reorderable list runs vertically or horizontally inside a centered container.
  - Bounded content width capped at `1440px`.
* **Alignment**: Horizontally centered reorderable list, text left-aligned inside cards.
* **Spacing**:
  - Slide margin padding: 32px.
  - Gaps between list cards: 16px.
* **Interaction Flow**: Standard HTML5 drag-and-drop or select-and-move controls. Drop targets display dotted accent border outlines.

---

## 9. Responsive Scaling Rules

* **Instruction Title Font**:
  - Sizing: `font-size: clamp(1.1rem, 3vw, 1.5rem)`
* **Reorderable Card Font**:
  - Sizing: `font-size: clamp(0.9rem, 2vw, 1.1rem)`
  - Wrapping: Text wraps inside cards. Dynamic card height resizes automatically.
* **Step Number Badge Font**:
  - Sizing: `font-size: clamp(0.75rem, 1.8vw, 0.95rem)`.

---

## 10. Interaction State Architecture

```text
[Initial (Randomized)] ──(Drag Item)──> [Reordered State] ──(Tap Submit)──> [Submitted]
                                                                                │
                                                              ┌─────────────────┴─────────────────┐
                                                              ▼                                   ▼
                                                       [Correct Order]                     [Incorrect Order]
```

* **Initial (Randomized)**: Items are scrambled. Submit button is active (but sequence is incorrect).
* **Reordered State**: User has rearranged items. Selected items display highlight shadows.
* **Submitted**: Final sequence index array evaluated.
* **Correct Order**: Items match `correctOrderIndex`. Order badges show success colors (`--color-success`).
* **Incorrect Order**: Mismatch. Badges show error colors (`--color-error`), indicating incorrect positions.

---

## 11. Feedback Architecture

* **Success Feedback**: Renders `PH_FEEDBACK_SUCCESS` using success highlights.
* **Corrective Feedback**: Renders `PH_FEEDBACK_FAIL` showing error indicators, highlighting which nodes reside in the incorrect position.

---

## 12. Accessibility Specification

* **Focus Order**:
  1. Instruction Title
  2. Reorderable cards (tab sequentially through items 1 to N)
  3. Action buttons (Submit / Reset)
* **Keyboard Navigation**:
  - Focus an item with `Tab`. Pressing `Space` grabs the item. Using `Up`/`Down` Arrow keys moves the item's position in the list. Pressing `Space` or `Enter` again drops the item at the new position.
* **Screen Reader Expectations**:
  - List container uses `role="list"`. Individual cards use `role="listitem"` and include `aria-roledescription="draggable item"`.
  - Position changes are announced dynamically (e.g., "Item moved to position 2 of 4").
* **Touch Targets**: Bounding boxes for drag handles and card items must exceed `44px x 44px`.

---

## 13. Translation Specification

* **RTL Behavior**:
  - Drag handles mirror to display on the left side of cards.
  - Text reads right-to-left and aligns right.
* **LTR Behavior**: Default LTR layout (Drag Handle Right, Text Left).
* **Text Expansion Handling**: Card layouts allocate 30% horizontal space buffer. Heights scale dynamically.

---

## 14. Validation Rules

* **Question Required**: `PH_QUESTION` must contain non-empty string.
* **Item Count Validation**: List must contain between 3 and 6 items. Compilation fails if < 3 or > 6 items are configured.
* **Order Index Mapping**: Every item must possess a unique `correctOrderIndex` from `0` to `N-1`.

---

## 15. Analytics Metadata

* **Attempt Count**: Integer tracking submission attempts.
* **Success Status**: Boolean tracking correct order completion.
* **Sequence Path History**: Array tracking step position movements.
* **Time Spent**: Float tracking duration in seconds.

---

## 16. Viewer Metadata

* **Preview Requirements**: Render states (scrambled list, item being dragged, submitted result).
* **Sample Data Requirements**: Test dataset representing 4 chronological steps.
* **Theme Preview Support**: Checked against Dark Matte and Light Clean configurations.

---

## 17. Player Metadata

* **Runtime Requirements**: Engine tracks active list item sequence array.
* **State Persistence**: Preserve current sequence order if learner leaves slide and returns.
* **Retry Behavior**: Scramble item sequence order and re-enable active states.

---

## 18. JSON Schema Blueprint

```json
{
  "templateId": "IT3",
  "version": "1.0.0",
  "question": "Arrange the course compilation steps in chronological order.",
  "items": [
    {
      "id": "step-1",
      "text": "Verify data structures and check limits.",
      "correctOrderIndex": 0
    },
    {
      "id": "step-2",
      "text": "Bind placeholders to template nodes.",
      "correctOrderIndex": 1
    },
    {
      "id": "step-3",
      "text": "Swap text and flip LTR/RTL layout direction.",
      "correctOrderIndex": 2
    },
    {
      "id": "step-4",
      "text": "Mount DOM components and bind touch targets.",
      "correctOrderIndex": 3
    }
  ],
  "feedback": {
    "success": "Correct! You successfully sequenced the compilation lifecycle.",
    "fail": "Incorrect. Review the order of validation and binding."
  }
}
```
