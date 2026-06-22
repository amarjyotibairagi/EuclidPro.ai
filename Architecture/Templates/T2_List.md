# T2 List - Template Specification

## 1. Template Identity

* **Template ID**: `T2`
* **Template Name**: List
* **Version**: `1.0.0`
* **Category**: Information / Reinforcement
* **Description**: Groups factual statements, rules, classifications, or structured criteria of equal conceptual weight. It utilizes a grid or vertical list cards displaying icon badges, item headings, and short explanatory descriptions.

---

## 2. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Grids collapse into a single vertical column (`flex-col` or `grid-cols-1`).
  - Cards take full viewport width minus container margins.
  - Spacing: 16px container margins and 8px gaps between items.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Multi-column layout grids (e.g. 2-column or 3-column rows).
  - Maximum content width capped at `1440px`.
  - Spacing: 32px container padding, with cards distributed evenly.

---

## 3. Supported Themes

* **Theme Compatibility**: Fully compatible with CSS variables styling grids and card containers.
* **Theme Independence**: Grid items position relative to count limits. Theme defines card borders, background solid colors, and icon colors.
* **Visual Tokens Expected**:
  - `--font-display`: Title font family
  - `--font-body`: Item headings and paragraphs font family
  - `--color-bg-primary`: Slide background color
  - `--color-bg-card`: Card element background fill color
  - `--color-text-primary`: Primary text color
  - `--color-text-secondary`: Card description paragraphs color
  - `--color-border-primary`: Outline card border color
  - `--color-brand-primary`: Active item highlights and icons

---

## 4. Template Containers

```text
T2 Slide Container
├─ Header Container (Metadata tag / category indicator)
├─ Content Header (Slide Title & Intro paragraph text)
├─ Grid/List Container (2-5 items list)
│  ├─ List Item Card 1 (Icon, Item Title, Item Description)
│  ├─ List Item Card 2 (Icon, Item Title, Item Description)
│  └─ List Item Card N (Icon, Item Title, Item Description)
└─ Footer Container
```

---

## 5. Placeholder Definitions

```yaml
PH_TITLE:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 80
  validationRules: "Plain text. Title heading structure."

PH_INTRO:
  type: text
  required: false
  multipleAllowed: false
  maxChars: 200
  validationRules: "Short introductory description preceding list items."

PH_ITEMS:
  type: list
  required: true
  minItems: 2
  maxItems: 5
  itemProperties:
    itemTitle:
      type: text
      required: true
      maxChars: 50
    itemBody:
      type: text
      required: true
      maxChars: 150
    itemIcon:
      type: icon
      required: false
```

---

## 6. Portrait Layout Specification

* **Component Arrangement**:
  - Layout stacks vertically.
  - Title and Intro are at the top, centered or left-aligned.
  - List items are rendered as sequential vertical cards stacked downwards (`flex flex-col gap-3`).
* **Alignment**: Text within cards is left-aligned. Icons reside on the left margin of the title.
* **Spacing**:
  - Slide margin padding: 16px.
  - Gaps between card nodes: 12px.
* **Container Priorities**: List items must remain fully visible. Card heights scale dynamically according to text volume.

---

## 7. Landscape Layout Specification

* **Component Arrangement**:
  - Title and Intro occupy full width at the top.
  - Cards arrange into a balanced grid layout:
    - 2 items → 2-column single row.
    - 3 items → 3-column single row.
    - 4 items → 2x2 grid layout.
    - 5 items → 3+2 grid layout (centered bottom row).
  - Maximum content container width capped at `1440px`.
* **Alignment**: Left-aligned card texts, grid cells centered inside the outer container.
* **Spacing**:
  - Slide margin padding: 32px.
  - Gaps between grid cells: 16px to 24px.
* **Container Priorities**: All list items must fit without spilling. Horizontal scrolling is forbidden.

---

## 8. Responsive Scaling Rules

* **Slide Title Font**:
  - Sizing: `font-size: clamp(1.2rem, 3.5vw, 1.75rem)`
* **Card Title Font**:
  - Sizing: `font-size: clamp(0.95rem, 2.2vw, 1.15rem)`
  - Thresholds:
    - 0-20 chars → Normal size (`2.2vw`)
    - 21-50 chars → Reduced size (`1.8vw`)
* **Card Body Font**:
  - Sizing: `font-size: clamp(0.75rem, 1.8vw, 0.95rem)`
  - Wrapping: Forced wrap on space boundary; paragraph box height expands to fit.

---

## 9. Animation Specification

* **Entry Animation**:
  - Slide background fade-in (400ms).
* **Reveal Sequence (Staggered)**:
  - Step 1: Title and Intro fade in (200ms).
  - Step 2: List items fade in and slide up sequentially (`opacity: 0` to `1`, slide offset: `15px`, duration: 250ms per card, stagger delay: 80ms).
* **Reduced Motion Behavior**:
  - Sequential stagger remains but offsets are set to zero. Cards fade in sequentially with a 50ms fade transition.

---

## 10. Accessibility Specification

* **Focus Order**:
  1. Slide Header / Title
  2. Intro paragraph
  3. List Item Cards (tabs sequentially through items 1 to N)
* **Screen Reader Labels**:
  - List container uses `role="list"` and individual cards use `role="listitem"`.
  - Icon badges are configured with `aria-hidden="true"`.
* **Contrast Requirements**: Card background fill and outline must offer high contrast against slide background, and card text must satisfy AA contrast requirements (minimum 4.5:1).
* **Touch Target Requirements**: Cards acting as tap/reveal triggers must maintain a minimum bounding box of `44px x 44px`.

---

## 11. Translation Specification

* **RTL Behavior**:
  - Grid cell ordering reverses: column columns map right-to-left.
  - Card layouts shift to mirror: icon badge on the right, text starts from the right and aligns right (`text-right`).
* **LTR Behavior**: Standard left-to-right grid flow.
* **Text Expansion Handling**: Card layouts allocate a minimum of 30% horizontal space buffer. Grid container wraps gracefully to a new row if items expand.

---

## 12. Validation Rules

* **Required Placeholders**: `PH_TITLE`, `PH_ITEMS`.
* **Item Capacity Constraints**:
  - Count: Must be between 2 and 5 elements. Compile fails if list contains 1 or > 5 items.
* **Character Limits**:
  - `itemTitle`: Maximum 50 characters.
  - `itemBody`: Maximum 150 characters.
  - `PH_TITLE`: Maximum 80 characters.
* **Overflow Handling**: Card content exceeding limits triggers compilation rejection to prevent display clip.

---

## 13. Viewer Metadata

* **Preview Data Requirements**:
  - List array holding 4 items:
    - 1: Title "Reusable Structures", body "Visual shells agnostic of topic."
    - 2: Title "Responsive Layouts", body "Adapts size across mobile/tablet."
    - 3: Title "Accessibility", body "Embedded focus outlines."
    - 4: Title "Translation", body "Language expansion buffers."
* **Theme Preview Support**: Checked against Dark Matte and Light Clean themes.
* **Translation Preview Support**: Mirrors layout under RTL checks.

---

## 14. JSON Schema Blueprint

```json
{
  "templateId": "T2",
  "version": "1.0.0",
  "placeholders": {
    "title": {
      "type": "text",
      "value": "Course Template Key Properties"
    },
    "intro": {
      "type": "text",
      "value": "Every EuclidPro slide is limited to one primary learning point. Use lists to group facts of equal structural weight."
    },
    "items": [
      {
        "id": "item-1",
        "title": "Reusable Structures",
        "body": "Templates are visual frames agnostic of topic.",
        "icon": "Layers"
      },
      {
        "id": "item-2",
        "title": "Responsive Geometry",
        "body": "Grids collapse dynamically on narrow viewports.",
        "icon": "Cpu"
      },
      {
        "id": "item-3",
        "title": "Accessibility Built-in",
        "body": "Pre-coded ARIA trees and focus mapping.",
        "icon": "Activity"
      },
      {
        "id": "item-4",
        "title": "Translation Safe",
        "body": "CSS padding buffers account for local text expansions.",
        "icon": "Sparkles"
      }
    ]
  }
}
```
