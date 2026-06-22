# T3 Comparison - Template Specification

## 1. Template Identity

* **Template ID**: `T3`
* **Template Name**: Comparison
* **Version**: `1.0.0`
* **Category**: Explanation / Behaviour / Visual
* **Description**: Compares or contrasts two concepts, ideas, or rule sets side-by-side. It utilizes a symmetrical double-column layout structure to highlight differences (such as Do/Don't, Myth/Reality, or Advantage/Disadvantage pairings).

---

## 2. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Symmetrical columns collapse into a vertical stack (`flex-col`).
  - The Left Column resides above the Right Column.
  - Spacing: 16px container padding, with a distinctive divider line separating the two blocks.
* **Landscape (Desktop/Tablet >= 768px)**:
  - 2-column side-by-side symmetrical grid (`grid-cols-2`).
  - Columns share equal width (50% each minus gap spacing).
  - Maximum content container width is capped at `1440px`.
  - Spacing: 32px margins with a vertical divider or clear space gap between columns.

---

## 3. Supported Themes

* **Theme Compatibility**: Integrates with variables defining card fills, outline borders, and contrast highlights.
* **Theme Independence**: Symmetrical column split is locked. Theme sets background colors, column header borders, and icon highlight states.
* **Visual Tokens Expected**:
  - `--font-display`: Slide header title font family
  - `--font-body`: Column headers and paragraphs font family
  - `--color-bg-primary`: Slide background color
  - `--color-bg-card`: Card element background color
  - `--color-text-primary`: Primary text color
  - `--color-border-primary`: Column borders or vertical divider line style
  - `--color-brand-primary`: Left column highlight (e.g. correct behavior)
  - `--color-brand-secondary`: Right column highlight (e.g. incorrect behavior/myth)

---

## 4. Template Containers

```text
T3 Slide Container
├─ Header Container (Metadata tag / category indicator)
├─ Content Header (Slide Title)
├─ Symmetrical Split Grid Container (2 columns)
│  ├─ Left Column Container
│  │  ├─ Left Media Container (Optional)
│  │  ├─ Left Column Header
│  │  └─ Left Column Body Text
│  └─ Right Column Container
│     ├─ Right Media Container (Optional)
│     ├─ Right Column Header
│     └─ Right Column Body Text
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
  validationRules: "Plain text slide heading."

PH_LEFT_HEADER:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 40
  validationRules: "Heading label for left column."

PH_LEFT_BODY:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 250
  validationRules: "Content paragraph for left column."

PH_LEFT_MEDIA:
  type: media
  required: false
  multipleAllowed: false
  supportedTypes: ["image/jpeg", "image/png", "image/svg+xml"]
  validationRules: "Optional graphic for left column. Requires alt text."

PH_RIGHT_HEADER:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 40
  validationRules: "Heading label for right column."

PH_RIGHT_BODY:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 250
  validationRules: "Content paragraph for right column."

PH_RIGHT_MEDIA:
  type: media
  required: false
  multipleAllowed: false
  supportedTypes: ["image/jpeg", "image/png", "image/svg+xml"]
  validationRules: "Optional graphic for right column. Requires alt text."
```

---

## 6. Portrait Layout Specification

* **Component Arrangement**:
  - Vertical flow stack (`flex flex-col items-stretch justify-start`).
  - Category tag -> Title -> Left Column Card -> Divider -> Right Column Card.
* **Alignment**: Text within column cards is left-aligned. Headers are centered or left-aligned within their cards.
* **Spacing**:
  - Slide margin padding: 16px.
  - Gap between cards: 16px.
* **Container Priorities**: Both cards must be displayed fully. Elements stack vertically, using standard document order.

---

## 7. Landscape Layout Specification

* **Component Arrangement**:
  - Slide Title is at the top.
  - Left Column Container and Right Column Container sit side-by-side (`flex flex-row items-stretch` or `grid grid-cols-2`).
  - Bounded content width capped at `1440px`.
* **Alignment**: Columns align to the top (`items-start`). Internal elements within columns flow vertically.
* **Spacing**:
  - Slide margin padding: 32px.
  - Column gap spacing: 24px to 32px.
* **Container Priorities**: Equal-width container layout (50%/50% width distribution). If optional images exist, they scale to fit their respective columns.

---

## 8. Responsive Scaling Rules

* **Slide Title Font**:
  - Sizing: `font-size: clamp(1.2rem, 3.5vw, 1.75rem)`
* **Column Header Font**:
  - Sizing: `font-size: clamp(1rem, 2.5vw, 1.25rem)`
  - Thresholds:
    - 0-20 chars → Normal size (`2.5vw`)
    - 21-40 chars → Compact size (`2vw`)
* **Column Body Font**:
  - Sizing: `font-size: clamp(0.75rem, 1.8vw, 0.95rem)`
  - Wrapping: Text wraps dynamically to fit width; column container vertical height stretches to prevent clipping.

---

## 9. Animation Specification

* **Entry Animation**:
  - Master fade-in (400ms).
* **Reveal Sequence**:
  - Step 1: Slide Title fades in (200ms).
  - Step 2: Left Column fades in and slides from the left slightly (`opacity: 0` to `1`, offset: `-15px`, duration: 300ms, delay: 100ms).
  - Step 3: Right Column fades in and slides from the right slightly (`opacity: 0` to `1`, offset: `15px`, duration: 300ms, delay: 200ms).
* **Reduced Motion Behavior**:
  - Horizontal slide offsets are disabled. Columns fade in simultaneously or sequentially with a simple 100ms fade transition.

---

## 10. Accessibility Specification

* **Focus Order**:
  1. Slide Header
  2. Left Column (Header -> Body -> Media if interactive)
  3. Right Column (Header -> Body -> Media if interactive)
* **Screen Reader Labels**:
  - Columns use `role="region"` with `aria-label` or `aria-labelledby` referencing the column header.
* **Contrast Requirements**: Text meets WCAG AA contrast (minimum 4.5:1). Distinct border lines separate the columns.
* **Touch Target Requirements**: Any interactive elements (expand/reveal buttons or media zoom controls) must be at least `44px x 44px`.

---

## 11. Translation Specification

* **RTL Behavior**:
  - Symmetrical columns swap positions: Left Column displays on the right, Right Column on the left.
  - Text alignment inside cards shifts to right-aligned (`text-right`) and flows right-to-left.
* **LTR Behavior**: Standard left-to-right alignment.
* **Text Expansion Handling**: Grid cells allocate a 30% horizontal space buffer. Height scales dynamically to accommodate text expansion.

---

## 12. Validation Rules

* **Required Placeholders**: `PH_TITLE`, `PH_LEFT_HEADER`, `PH_LEFT_BODY`, `PH_RIGHT_HEADER`, `PH_RIGHT_BODY`.
* **Character Limits**:
  - `PH_LEFT_HEADER` / `PH_RIGHT_HEADER`: Rejected if > 40 characters.
  - `PH_LEFT_BODY` / `PH_RIGHT_BODY`: Rejected if > 250 characters.
* **Overflow Handling**: Column elements exceeding limits trigger compilation rejection.

---

## 13. Viewer Metadata

* **Preview Data Requirements**:
  - Title: "Template vs Visual Theme"
  - Left Header: "Template (Structure)"
  - Left Body: "Defines grids, placeholders, scale limits, and accessibility focus maps."
  - Right Header: "Theme (Styling)"
  - Right Body: "Defines color palettes, font family styles, borders, and shadows."
* **Theme Preview Support**: Checked against Dark Matte and Light Clean configurations.
* **Translation Preview Support**: Validated using RTL direction toggle.

---

## 14. JSON Schema Blueprint

```json
{
  "templateId": "T3",
  "version": "1.0.0",
  "placeholders": {
    "title": {
      "type": "text",
      "value": "Template vs Visual Theme"
    },
    "leftColumn": {
      "header": "Template (Structure)",
      "body": "Defines the grids, placeholder definitions, layout dimensions, animations, and accessibility focus maps. Structures remain completely fixed across courses.",
      "media": null
    },
    "rightColumn": {
      "header": "Theme (Styling)",
      "body": "Defines color palettes, font family styles, border widths, shadows, and custom branding assets. Swap-ready CSS variable configurations.",
      "media": null
    }
  }
}
```
