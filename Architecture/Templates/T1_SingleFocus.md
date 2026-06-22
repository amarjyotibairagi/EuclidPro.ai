# T1 Single Focus - Template Specification

## 1. Template Identity

* **Template ID**: `T1`
* **Template Name**: Single Focus
* **Version**: `1.0.0`
* **Category**: Information / Explanation / Reinforcement
* **Description**: Focuses on presenting a single learning point, definition, memory aid, or critical reminder with maximum prominence. It integrates a dominant media element (graphic or video) centered above a headline and descriptive context paragraph.

---

## 2. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Flex stack orientation: Vertical column (`flex-col`).
  - Alignment: Center-aligned items.
  - Media occupies full width with height scaled to maintain aspect ratio.
  - Spacing: 16px container margins and compact layout gaps.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Flex stack orientation: Vertical column (`flex-col`).
  - Content width is capped at a maximum of `1440px`.
  - Spacing: 32px margins with larger, open layout gaps to maximize clean whitespace.
  - Media width is bounded to `max-w-xl` and centered to prevent vertical scrolling.

---

## 3. Supported Themes

* **Theme Compatibility**: Must support standard CSS variable themes defining color layers and typography.
* **Theme Independence**: The template geometry (grid flow, container padding, element order) is locked. Changing themes affects color palette and fonts but never shifts layout structure.
* **Visual Tokens Expected**:
  - `--font-display`: Headline/Title font family
  - `--font-body`: Body description font family
  - `--color-bg-primary`: Slide background color (matte layer)
  - `--color-text-primary`: Primary text color
  - `--color-text-secondary`: Description text color
  - `--color-border-primary`: Outlines and divider styles
  - `--color-brand-primary`: Selected theme accent color for highlights

---

## 4. Template Containers

```text
T1 Slide Container
├─ Header Container (Metadata tag / category indicator)
├─ Media Container (Placeholder container for visual asset)
├─ Content Container
│  ├─ Title Text block
│  └─ Description Text block
└─ Footer Container (Media caption / source citation)
```

---

## 5. Placeholder Definitions

```yaml
PH_TITLE:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 80
  validationRules: "Cannot contain HTML tags. Literal strings only."

PH_BODY:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 350
  validationRules: "Plain text only. Paragraph line breaks normalized."

PH_MEDIA:
  type: media
  required: true
  multipleAllowed: false
  supportedTypes: ["image/jpeg", "image/png", "image/svg+xml", "video/mp4"]
  validationRules: "Mandatory alt text configuration required."

PH_CAPTION:
  type: text
  required: false
  multipleAllowed: false
  maxChars: 100
  validationRules: "Plain text caption associated with PH_MEDIA."
```

---

## 6. Portrait Layout Specification

* **Component Arrangement**:
  - Structured as a single vertical column (`flex flex-col items-center justify-start`).
  - Order: Category Tag -> Media Container -> Title -> Body -> Caption.
* **Alignment**: All elements are center-aligned.
* **Spacing**:
  - Slide margin padding: 16px.
  - Gap between elements: 12px to 16px.
* **Container Priorities**: Media container takes vertical priority, followed by the Title, and then the Body description.

---

## 7. Landscape Layout Specification

* **Component Arrangement**:
  - Vertical stack column (`flex flex-col items-center justify-center`).
  - Container width restricted to a maximum of `1440px` and centered within the viewport.
* **Alignment**: Elements are horizontally centered. Text alignment is left-aligned or centered depending on brand rules.
* **Spacing**:
  - Slide margin padding: 32px.
  - Gap between containers: 24px.
* **Container Priorities**: Title and description must remain completely visible. Media container is restricted to `max-w-xl` (576px wide, resulting in `324px` height at 16:9 aspect-ratio) to prevent vertical overflow and scrolling.

---

## 8. Responsive Scaling Rules

* **Title Font Scaling (`PH_TITLE`)**:
  - Fluid sizing: `font-size: clamp(1.25rem, 4vw, 2rem)`
  - Thresholds:
    - 0-30 chars → `Large` (`4vw`)
    - 31-50 chars → `Medium` (`3.2vw`)
    - 51-80 chars → `Small` (`2.5vw`)
* **Body Font Scaling (`PH_BODY`)**:
  - Fluid sizing: `font-size: clamp(0.875rem, 2vw, 1.125rem)`
  - Wrapping: Automated word-wrapping on whitespace boundaries. Text must never expand container width.

---

## 9. Animation Specification

* **Entry Animation**:
  - Master slide fade-in (`opacity: 0` to `opacity: 1`, duration: 400ms, ease-out).
* **Reveal Sequence**:
  - Step 1: Media placeholder slides up slightly and fades in (duration: 300ms, delay: 100ms).
  - Step 2: Title & Category tag fade in (duration: 250ms, delay: 200ms).
  - Step 3: Body paragraph fades in (duration: 250ms, delay: 300ms).
* **Reduced Motion Behavior**:
  - All transform offsets are disabled. Animations collapse to a simple, instantaneous fade-in (`opacity: 1` instantly or via a 100ms fade).

---

## 10. Accessibility Specification

* **Focus Order**:
  1. Category Tag (static read-only label)
  2. Media Container (focusable if interactive or holds video controls)
  3. Title Heading (`<h1>` or `<h2>` depending on page layout hierarchy)
  4. Body Context text
  5. Media Caption (`aria-describedby` reference)
* **Screen Reader Labels**:
  - Media container is bound to `aria-label="Visual illustration"` with mandatory `alt` text mapping.
* **Contrast Requirements**: Solid high-contrast text color against the primary slide background. Meets WCAG 2.2 AA (minimum 4.5:1 ratio).
* **Touch Target Requirements**: Any interactive elements (video play controls, details button) must be at least `44px x 44px`.

---

## 11. Translation Specification

* **RTL Behavior**: Text alignment shifts to right-aligned (`text-right`). Category tag, heading title, and description read right-to-left.
* **LTR Behavior**: Text alignment is left-aligned (`text-left`) or centered by default.
* **Text Expansion Handling**: Layout spacing includes a minimum of 30% container width buffers. Font scaling drops one font step automatically if word length triggers clipping.

---

## 12. Validation Rules

* **Required Placeholders**: `PH_TITLE`, `PH_BODY`, `PH_MEDIA` must contain non-empty data.
* **Character Limits**:
  - `PH_TITLE`: Rejected if length > 80 characters.
  - `PH_BODY`: Rejected if length > 350 characters.
  - `PH_CAPTION`: Warned if length > 100 characters.
* **Layout Overflow Rules**: Renderer must check that total calculated height of media + text elements + padding does not exceed the viewport container height constraint.

---

## 13. Viewer Metadata

* **Preview Data Requirements**:
  - Title: "01. Core Concept Model"
  - Body: "Slide templates define visual arrangements while themes inject style sheets. This decouples visual variables."
  - Media: Sample image asset path.
* **Theme Preview Support**: Verified for both Dark Matte and Light Clean configurations.
* **Translation Preview Support**: Validated using RTL direction toggle.

---

## 14. JSON Schema Blueprint

```json
{
  "templateId": "T1",
  "version": "1.0.0",
  "placeholders": {
    "category": {
      "type": "text",
      "value": "Core Concept"
    },
    "title": {
      "type": "text",
      "value": "01. Define Core Module Concept"
    },
    "body": {
      "type": "text",
      "value": "Slide architecture decouples the structural logic of a lesson from the color palettes and styling. This creates a reusable presentation container that displays fluidly on any screen."
    },
    "media": {
      "type": "image",
      "url": "/assets/placeholder_t1.svg",
      "alt": "Diagram detailing standard slide decoupling layers"
    },
    "caption": {
      "type": "text",
      "value": "T1 media_container [aspect-video]"
    }
  }
}
```
