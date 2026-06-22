# T6 Application - Template Specification

## 1. Template Identity

* **Template ID**: `T6`
* **Template Name**: Application
* **Version**: `1.0.0`
* **Category**: Application
* **Description**: Presents context-rich stories, real-world case studies, best practices in action, or situational analyses. It utilizes an asymmetrical, editorial magazine-style typographic layout containing a prominent key callout quote block, context paragraph, and structured analysis commentary.

---

## 2. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Layout collapses into a single vertical column (`flex-col`).
  - Key Callout Quote block sits at the top to establish visual focus, followed by the Context paragraph, and finally the Commentary/Analysis notes.
  - Spacing: 16px container padding, 16px gaps.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Asymmetrical multi-column layout grid.
  - Callout Quote block occupies a highlighted left/top section, with Context and Commentary text wrapping or aligning side-by-side in asymmetric columns (e.g. 1/3 and 2/3 column layout).
  - Maximum content container width capped at `1440px`.
  - Spacing: 32px margins with prominent padding around the callout block.

---

## 3. Supported Themes

* **Theme Compatibility**: Integrates with variables defining callout boxes, quote borders, and text columns.
* **Theme Independence**: Typographic layout hierarchy is locked. Theme controls quote border style/color, quote block background shading, text size, and fonts.
* **Visual Tokens Expected**:
  - `--font-display`: Slide title and callout quote font family (often high-contrast serif or bold sans-serif)
  - `--font-body`: Case study body and commentary font family
  - `--color-bg-primary`: Slide background color
  - `--color-bg-quote`: Callout quote background fill color
  - `--color-text-primary`: Primary text color
  - `--color-text-italic`: Quote text color (e.g. italic styled)
  - `--color-border-quote`: Quote left accent border highlight color

---

## 4. Template Containers

```text
T6 Slide Container
├─ Header Container (Metadata tag / category indicator)
├─ Content Header (Slide Title)
├─ Asymmetrical Editorial Layout Box (Grid/Flex)
│  ├─ Key Callout Quote Block (Accent border, italic quote text, citation source)
│  └─ Case Analysis Body Columns
│     ├─ Context Section (Paragraph describing the real-world situation)
│     └─ Commentary Section (Analytical notes, lessons learned, or best practices)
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

PH_QUOTE:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 200
  validationRules: "Highlight callout statement or quote. Rendered with italic font."

PH_CITATION:
  type: text
  required: false
  multipleAllowed: false
  maxChars: 50
  validationRules: "Quote author or citation source (e.g., 'Lessons Learned')."

PH_CONTEXT:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 300
  validationRules: "Case study situation narrative. Plain text."

PH_COMMENTARY:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 300
  validationRules: "Analytical commentary, best practice tips, or feedback. Plain text."
```

---

## 6. Portrait Layout Specification

* **Component Arrangement**:
  - Arranged as a single vertical column (`flex flex-col items-stretch justify-start`).
  - Order: Title -> Callout Quote Block -> Context text block -> Commentary text block.
* **Alignment**: Text aligns to left margin. Quote block has a prominent left border.
* **Spacing**:
  - Slide margin padding: 16px.
  - Gap between components: 16px.
* **Container Priorities**: Callout Quote Block takes vertical prominence. Context and Commentary follow sequentially.

---

## 7. Landscape Layout Specification

* **Component Arrangement**:
  - Slide Title is at the top.
  - Asymmetrical grid split:
    - **Quote Block Column**: Spans left (40% width) or spans full width at the top depending on text size.
    - **Narrative Columns**: Spans right (60% width) arranged as two adjacent columns for Context and Commentary/Analysis.
  - Bounded content width capped at `1440px`.
* **Alignment**: Top alignment for side-by-side elements. Quote box left border acts as a strong visual anchor.
* **Spacing**:
  - Slide margin padding: 32px.
  - Gap between asymmetrical columns: 24px to 32px.
* **Container Priorities**: Quote block is emphasized to draw immediate focus. Paragraph layout flows beneath.

---

## 8. Responsive Scaling Rules

* **Slide Title Font**:
  - Sizing: `font-size: clamp(1.2rem, 3.5vw, 1.75rem)`
* **Callout Quote Font**:
  - Sizing: `font-size: clamp(1.05rem, 2.8vw, 1.35rem)`
  - Thresholds:
    - 0-80 chars → Large (`2.8vw`)
    - 81-200 chars → Medium (`2.2vw`)
* **Body & Commentary Fonts**:
  - Sizing: `font-size: clamp(0.75rem, 1.8vw, 0.95rem)`
  - Wrapping: Automated line-wrapping to fit column widths.

---

## 9. Animation Specification

* **Entry Animation**:
  - Slide background fade-in (400ms).
* **Reveal Sequence**:
  - Step 1: Slide Title fades in (200ms).
  - Step 2: Callout Quote block slides in from the left and fades (`opacity: 0` to `1`, offset: `-15px`, duration: 300ms, delay: 100ms).
  - Step 3: Context and Commentary paragraphs fade in sequentially (`opacity: 0` to `1`, duration: 250ms, stagger delay: 100ms).
* **Reduced Motion Behavior**:
  - Offsets are disabled. Elements fade in sequentially with a 100ms fade transition.

---

## 10. Accessibility Specification

* **Focus Order**:
  1. Slide Title
  2. Callout Quote Box (announced as a blockquote, citation read)
  3. Context text paragraph
  4. Commentary/Analysis paragraph
* **Screen Reader Labels**:
  - Callout Quote Box uses semantic HTML `<blockquote>` and has `aria-label="Key observation quote"`.
* **Contrast Requirements**: Text meets WCAG AA contrast (minimum 4.5:1). Quote left-accent border meets 3:1 contrast.
* **Touch Target Requirements**: Any interactive links or citation tooltips must be at least `44px x 44px`.

---

## 11. Translation Specification

* **RTL Behavior**:
  - Layout mirrors: Quote column swaps to the right side, narrative columns shift to the left.
  - Quote block left-border mirrors to become a **right-border**.
  - Text aligns right (`text-right`) and reads right-to-left.
* **LTR Behavior**: Default LTR column flow (Quote Left, Narrative Right).
* **Text Expansion Handling**: Grid elements allocate a minimum of 30% horizontal padding buffers to prevent overflows when translated into longer languages.

---

## 12. Validation Rules

* **Required Placeholders**: `PH_TITLE`, `PH_QUOTE`, `PH_CONTEXT`, `PH_COMMENTARY`.
* **Character Limits**:
  - `PH_QUOTE`: Rejected if > 200 characters.
  - `PH_CONTEXT` / `PH_COMMENTARY`: Rejected if > 300 characters.
* **Overflow Rules**: Combined character limits of context + commentary + quote must not exceed 800 characters to protect visual whitespace.

---

## 13. Viewer Metadata

* **Preview Data Requirements**:
  - Title: "Framer Studio Case Analysis"
  - Quote: "The transition from structure to styling is where most visual layouts fail. EuclidPro solves this via template lockups."
  - Citation: "Design Lead"
  - Context: "Analyzing Framer's designer-developer handoff flows. We look at how spacing coordinates match runtime styles..."
  - Commentary: "By enforcing fixed visual containers, the system prevents runtime styling pollution while keeping layouts dynamic."
* **Theme Preview Support**: Checked against Dark Matte and Light Clean themes.
* **Translation Preview Support**: Validated using RTL direction toggle.

---

## 14. JSON Schema Blueprint

```json
{
  "templateId": "T6",
  "version": "1.0.0",
  "placeholders": {
    "title": {
      "type": "text",
      "value": "Framer Studio Case Analysis"
    },
    "quoteBlock": {
      "quote": "The transition from structure to styling is where most visual layouts fail. EuclidPro solves this via template lockups.",
      "citation": "Design Lead"
    },
    "context": {
      "type": "text",
      "value": "Analyzing Framer's designer-developer handoff flows. We look at how spacing coordinates match runtime styles..."
    },
    "commentary": {
      "type": "text",
      "value": "By enforcing fixed visual containers, the system prevents runtime styling pollution while keeping layouts dynamic."
    }
  }
}
```
