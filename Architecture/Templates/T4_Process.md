# T4 Process - Template Specification

## 1. Template Identity

* **Template ID**: `T4`
* **Template Name**: Process
* **Version**: `1.0.0`
* **Category**: Process
* **Description**: Showcases sequential steps, workflows, or chronological procedures. It utilizes a linear progression chain where steps are connected visually, highlighting active progress alongside detailed step descriptions.

---

## 2. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Progression chain stacks vertically (`flex-col`).
  - Connector lines run vertically between nodes.
  - Spacing: 16px container padding, 12px gaps between step cards.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Progression chain runs horizontally (`flex-row`).
  - Connector lines run horizontally between nodes.
  - Maximum content container width is capped at `1440px`.
  - Step description panel is positioned below the step indicators.

---

## 3. Supported Themes

* **Theme Compatibility**: Integrates with variables defining step indicators, line connectors, and step panel colors.
* **Theme Independence**: Symmetrical progression flow (horizontal/vertical) is locked. Theme sets active step highlighting, outline widths, and font weight.
* **Visual Tokens Expected**:
  - `--font-display`: Title and step header font family
  - `--font-body`: Step body descriptions font family
  - `--color-bg-primary`: Slide background color
  - `--color-bg-card`: Step panel background fill color
  - `--color-text-primary`: Primary text color
  - `--color-border-primary`: Connector line color and step borders
  - `--color-brand-primary`: Active step color (indicator fill and border highlight)
  - `--color-text-brand`: Active step text accent color

---

## 4. Template Containers

```text
T4 Slide Container
├─ Header Container (Metadata tag / category indicator)
├─ Content Header (Slide Title)
├─ Process Progression Flow Container (Horizontal/Vertical chain)
│  ├─ Step Indicator 1 (Label/Number, Title, Connector Line)
│  ├─ Step Indicator 2 (Label/Number, Title, Connector Line)
│  └─ Step Indicator N (Label/Number, Title, Connector Line)
├─ Detailed Step Description Panel (Displays active step body context)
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
  validationRules: "Plain text slide title."

PH_STEPS:
  type: list
  required: true
  minItems: 3
  maxItems: 6
  itemProperties:
    stepLabel:
      type: text
      required: true
      maxChars: 10
      validationRules: "Step sequence indicator (e.g. '01', 'Step 1')."
    stepTitle:
      type: text
      required: true
      maxChars: 50
      validationRules: "Short title identifying the step."
    stepBody:
      type: text
      required: true
      maxChars: 200
      validationRules: "Detailed explanation text for the step."
```

---

## 6. Portrait Layout Specification

* **Component Arrangement**:
  - Structured vertically (`flex flex-col items-stretch justify-start`).
  - Order: Category -> Title -> Process Flow (vertical stack of nodes) -> Active Step Detail Panel.
  - Connector lines run vertically between circular step number badges.
* **Alignment**: Cards are left-aligned, and circular step badges align to the left margins.
* **Spacing**:
  - Slide margin padding: 16px.
  - Gaps between step cards: 12px.
* **Container Priorities**: The step timeline takes priority. The Active Detail Panel appears below the timeline to explain the selected node.

---

## 7. Landscape Layout Specification

* **Component Arrangement**:
  - Slide Title is at the top.
  - Process Progression Flow Container spans horizontally below the title (`flex flex-row items-center justify-between`).
  - Step indicators are arranged horizontally in a line with connector arrows/bars between them.
  - Active Step Description Panel resides below the flow container.
  - Bounded content width capped at `1440px`.
* **Alignment**: Horizontally aligned nodes, centered description text block inside the panel.
* **Spacing**:
  - Slide margin padding: 32px.
  - Gaps between horizontal nodes: 12px to 20px.
  - Vertical offset to Description Panel: 24px.
* **Container Priorities**: Timeline nodes are spaced proportionally. Active Detail Panel adapts height to content without clipping.

---

## 8. Responsive Scaling Rules

* **Slide Title Font**:
  - Sizing: `font-size: clamp(1.2rem, 3.5vw, 1.75rem)`
* **Step Title Font (Timeline Node)**:
  - Sizing: `font-size: clamp(0.85rem, 2vw, 1.05rem)`
  - Thresholds:
    - 0-20 chars → Normal (`2vw`)
    - 21-50 chars → Small (`1.6vw`)
* **Step Body Font (Detail Panel)**:
  - Sizing: `font-size: clamp(0.75rem, 1.8vw, 0.95rem)`
  - Wrapping: Text wraps dynamically within the Detail Panel borders.

---

## 9. Animation Specification

* **Entry Animation**:
  - Background fade-in (400ms).
* **Reveal Sequence**:
  - Step 1: Slide Title fades in (200ms).
  - Step 2: Step nodes fade in and slide up sequentially (`opacity: 0` to `1`, offset: `10px`, duration: 200ms per node, stagger delay: 80ms).
  - Step 3: Active Step Description Panel fades in (300ms, delay: 400ms).
* **Reduced Motion Behavior**:
  - Nodes fade in simultaneously with a simple 100ms fade transition. Slide offsets are disabled.

---

## 10. Accessibility Specification

* **Focus Order**:
  1. Slide Title
  2. Step Timeline Nodes (tabs sequentially from Step 1 to N; press space/enter to select/activate step)
  3. Active Step Description Panel (announces update on step change)
* **Screen Reader Labels**:
  - Timeline uses `role="list"` and `aria-label="Progress timeline"`.
  - Individual nodes use `role="listitem"` and `aria-current="step"` (for active step).
  - Active Step Description Panel uses `role="region"`, `aria-live="polite"` to announce step updates.
* **Contrast Requirements**: Step connectors, active badges, and outline borders meet AA contrast (minimum 3:1 for borders/lines, 4.5:1 for text).
* **Touch Target Requirements**: Step nodes must be at least `44px x 44px` to facilitate easy selection on mobile/tablet viewports.

---

## 11. Translation Specification

* **RTL Behavior**:
  - Progression direction flips: horizontal step timeline flows right-to-left.
  - Connector arrows point left (`←` instead of `→`).
  - Text reads right-to-left and aligns right.
* **LTR Behavior**: Default left-to-right progression flow.
* **Text Expansion Handling**: Grid blocks allocate a 30% horizontal space buffer. Gaps adjust automatically to prevent text overlaps.

---

## 12. Validation Rules

* **Required Placeholders**: `PH_TITLE`, `PH_STEPS`.
* **Step Capacity Constraints**:
  - Minimum of 3 steps, maximum of 6 steps. Processes containing 7+ steps fail compilation (user must segment them across multiple slides).
* **Character Limits**:
  - `stepTitle`: Maximum 50 characters.
  - `stepBody`: Maximum 200 characters.
* **Overflow Rules**: Node titles exceeding limits are rejected to maintain grid alignment.

---

## 13. Viewer Metadata

* **Preview Data Requirements**:
  - Steps list containing 4 steps:
    - 01: Title "Blueprints", body "Verify data structures and check limits."
    - 02: Title "Composition", body "Bind placeholders to template nodes."
    - 03: Title "Localization", body "Swap text and flip LTR/RTL layout direction."
    - 04: Title "Rendering", body "Mount DOM components and bind touch targets."
* **Theme Preview Support**: Checked against Dark Matte and Light Clean themes.
* **Translation Preview Support**: Validated using RTL direction toggle.

---

## 14. JSON Schema Blueprint

```json
{
  "templateId": "T4",
  "version": "1.0.0",
  "placeholders": {
    "title": {
      "type": "text",
      "value": "Course Compilation Lifecycle"
    },
    "steps": [
      {
        "id": "step-1",
        "label": "01",
        "title": "Blueprints",
        "body": "Verify data structures and check limits."
      },
      {
        "id": "step-2",
        "label": "02",
        "title": "Composition",
        "body": "Bind placeholders to template nodes."
      },
      {
        "id": "step-3",
        "label": "03",
        "title": "Localization",
        "body": "Swap text and flip LTR/RTL layout direction."
      },
      {
        "id": "step-4",
        "label": "04",
        "title": "Rendering",
        "body": "Mount DOM components and bind touch targets."
      }
    ]
  }
}
```
