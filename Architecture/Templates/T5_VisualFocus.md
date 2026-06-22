# T5 Visual Focus - Template Specification

## 1. Template Identity

* **Template ID**: `T5`
* **Template Name**: Visual Focus
* **Version**: `1.0.0`
* **Category**: Visual
* **Description**: Orients the slide layout around a dominant visual asset (such as a diagram, schematic, blueprint, map, or photograph). The media asset occupies the primary screen real estate, supplemented by a secondary text sidebar describing the key visual features or interactive hotspots.

---

## 2. Supported Viewports

* **Portrait (Mobile < 768px)**:
  - Layout stacks vertically (`flex-col`).
  - Media Container resides at the top, occupying full width.
  - Explanatory Text Sidebar wraps underneath the media container.
  - Spacing: 16px container padding, 12px vertical spacing between media and text.
* **Landscape (Desktop/Tablet >= 768px)**:
  - Multi-column split layout (`flex-row` or grid).
  - Media Container occupies the dominant area (minimum **60%** of the viewport width).
  - Explanatory Text Sidebar occupies the remaining space (maximum **40%** width) and supports internal scroll wrapping for longer text.
  - Maximum content container width capped at `1440px`.
  - Spacing: 32px margins.

---

## 3. Supported Themes

* **Theme Compatibility**: Integrates with variables defining canvas backgrounds, border highlights, and text labels.
* **Theme Independence**: Symmetrical or split layout bounds are locked. Theme controls card colors, border styling, media placeholder outline dashes, and text typography.
* **Visual Tokens Expected**:
  - `--font-display`: Title and headings font family
  - `--font-body`: Explanatory description font family
  - `--color-bg-primary`: Slide background color
  - `--color-bg-sidebar`: Sidebar panel background color
  - `--color-text-primary`: Primary text color
  - `--color-border-primary`: Outline borders and dashed media boundaries
  - `--color-brand-primary`: Highlight overlay colors (such as active hotspots)

---

## 4. Template Containers

```text
T5 Slide Container
├─ Header Container (Metadata tag / category indicator)
├─ Content Header (Slide Title)
├─ Split Viewport Layout Box (Horizontal/Vertical)
│  ├─ Sizable Media Container (Occupies >= 60% width in Landscape)
│  │  └─ Active Image/Video Element (object-fit mapping)
│  └─ Explanatory Text Sidebar (Occupies <= 40% width in Landscape)
│     ├─ Sidebar Section Header
│     └─ Sidebar Scrollable Content area (Description text / hotspot details)
└─ Footer Container (Alt text mapping / source references)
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

PH_MEDIA:
  type: media
  required: true
  multipleAllowed: false
  supportedTypes: ["image/jpeg", "image/png", "image/svg+xml"]
  validationRules: "Mandatory alt text is required for screen readers."

PH_SIDEBAR_TITLE:
  type: text
  required: false
  multipleAllowed: false
  maxChars: 50
  validationRules: "Heading title for the explanatory sidebar."

PH_SIDEBAR_BODY:
  type: text
  required: true
  multipleAllowed: false
  maxChars: 400
  validationRules: "Context text describing the graphic features. Supports line breaks."

PH_HOTSPOTS:
  type: array
  required: false
  multipleAllowed: true
  itemProperties:
    coordsX:
      type: number
      required: true
    coordsY:
      type: number
      required: true
    hotspotText:
      type: text
      required: true
      maxChars: 100
```

---

## 6. Portrait Layout Specification

* **Component Arrangement**:
  - Arranged as a single vertical column (`flex flex-col items-stretch justify-start`).
  - Order: Title -> Media Container -> Sidebar Title -> Sidebar Body.
* **Alignment**: Media container takes full width. Text within the sidebar wraps underneath.
* **Spacing**:
  - Slide margin padding: 16px.
  - Gap between media and sidebar content: 16px.
* **Container Priorities**: Media container is prioritized at the top of the mobile viewport, with description text wrapping underneath.

---

## 7. Landscape Layout Specification

* **Component Arrangement**:
  - Title sits at the top.
  - Media Container and Text Sidebar sit side-by-side (`flex flex-row items-stretch gap-6`).
  - Media Container takes a minimum of **60%** of the viewport width.
  - Text Sidebar takes a maximum of **40%** of the viewport width.
  - Bounded content width capped at `1440px`.
* **Alignment**: Media asset uses `object-fit: contain` or `object-fit: cover` to prevent clipping. Sidebar container aligns to top and supports overflow scrolling (`overflow-y-auto`).
* **Spacing**:
  - Slide margin padding: 32px.
  - Gap spacing between media and sidebar: 24px.
* **Container Priorities**: Media occupies the dominant left container. Explanatory Sidebar wraps details on the right.

---

## 8. Responsive Scaling Rules

* **Slide Title Font**:
  - Sizing: `font-size: clamp(1.2rem, 3.5vw, 1.75rem)`
* **Sidebar Title Font**:
  - Sizing: `font-size: clamp(0.95rem, 2.2vw, 1.15rem)`
* **Sidebar Body Font**:
  - Sizing: `font-size: clamp(0.75rem, 1.8vw, 0.95rem)`
  - Wrapping: Text must wrap inside the sidebar boundaries. Sidebar wrapper uses `overflow-y-auto` to scroll vertically if translation text expands.

---

## 9. Animation Specification

* **Entry Animation**:
  - Slide background fade-in (400ms).
* **Reveal Sequence**:
  - Step 1: Slide Title fades in (200ms).
  - Step 2: Media Container fades in with zoom-in transition (`opacity: 0` to `1`, `scale: 0.98` to `1.0`, duration: 350ms, delay: 100ms).
  - Step 3: Sidebar Panel slides from the right and fades in (`opacity: 0` to `1`, offset: `20px`, duration: 300ms, delay: 200ms).
* **Reduced Motion Behavior**:
  - Scale transforms and horizontal slide transitions are disabled. Elements fade in sequentially with a 100ms fade transition.

---

## 10. Accessibility Specification

* **Focus Order**:
  1. Slide Title
  2. Media Container (alt text announced)
  3. Hotspots (if interactive, tab sequentially through coordinate index)
  4. Sidebar Title & Description Body
* **Screen Reader Labels**:
  - Media tag requires a descriptive `alt` attribute. If hotspots are configured, the container uses `role="image"` and `aria-label` describing the schematic.
  - Hotspots use `role="button"` with `aria-label` announcing the spot number and text.
* **Contrast Requirements**: Text meets WCAG AA contrast (minimum 4.5:1). Highlights and borders meet 3:1 contrast.
* **Touch Target Requirements**: Hotspot button indicators must maintain a minimum bounding box of `44px x 44px`.

---

## 11. Translation Specification

* **RTL Behavior**:
  - Column orientation flips: Media Container displays on the right, Explanatory Sidebar displays on the left.
  - Sidebar text aligns right (`text-right`) and reads right-to-left.
* **LTR Behavior**: Standard left-to-right split (Media Left, Sidebar Right).
* **Text Expansion Handling**: Sidebar container is allocated a 40% maximum width with `overflow-y-auto` enabled, allowing translated paragraphs to expand vertically without bleeding below slide boundaries.

---

## 12. Validation Rules

* **Required Placeholders**: `PH_TITLE`, `PH_MEDIA`, `PH_SIDEBAR_BODY`.
* **Visual Constraints**:
  - Media container must take >= 60% width in landscape.
* **Character Limits**:
  - `PH_SIDEBAR_TITLE`: Maximum 50 characters.
  - `PH_SIDEBAR_BODY`: Maximum 400 characters.
* **Overflow Rules**: Alt text validation is verified during compile. Slide fails compilation if `PH_MEDIA` has no alt description.

---

## 13. Viewer Metadata

* **Preview Data Requirements**:
  - Title: "Unified Viewport Scaling Schema"
  - Sidebar Title: "Sidebar details"
  - Sidebar Body: "This sidebar wraps paragraphs in scroll-safe containers. The primary visual occupies the dominant screen space."
  - Media: Sample schematic image.
* **Theme Preview Support**: Checked against Dark Matte and Light Clean configurations.
* **Translation Preview Support**: Confirms RTL columns swap.

---

## 14. JSON Schema Blueprint

```json
{
  "templateId": "T5",
  "version": "1.0.0",
  "placeholders": {
    "title": {
      "type": "text",
      "value": "Unified Viewport Scaling Schema"
    },
    "media": {
      "type": "image",
      "url": "/assets/placeholder_t5.svg",
      "alt": "Schematic detailing the viewport scale boundaries"
    },
    "sidebar": {
      "title": "Sidebar details",
      "body": "This sidebar wraps paragraphs in scroll-safe containers. The primary visual occupies the dominant screen space (minimum 60% of layout area)."
    },
    "hotspots": [
      {
        "id": "spot-1",
        "coordsX": 35.4,
        "coordsY": 52.8,
        "text": "Primary display area (60% width)"
      },
      {
        "id": "spot-2",
        "coordsX": 75.0,
        "coordsY": 24.5,
        "text": "Explanatory sidebar panel"
      }
    ]
  }
}
```
