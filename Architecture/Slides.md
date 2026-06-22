# EuclidPro Slide Architecture Reference Document

This document is the definitive technical reference for the EuclidPro slide rendering system, template architecture, responsive behaviors, translation mappings, and future theme styling. 

---

## 1. Introduction

### Purpose of Slide Architecture
The slide architecture defines how content layouts are structured, scaled, and rendered. By segregating slide content structure from visual styles, the system ensures consistent rendering across multiple platforms, screens, languages, and accessibility tools.

### Purpose of Templates
Templates are static layout structures containing declared content placeholders. They define the structural grid of a slide, including where titles, paragraphs, images, and lists reside. A template does not own educational context; it serves as a reusable shell.

### Purpose of Interaction Templates
Interaction templates capture user inputs, choices, or behaviors to facilitate active recall, checks, and assessments. They provide structural input fields (such as options lists, connection coordinates, or sequence items) that match predefined visual patterns.

### Separation of Template Structure from Visual Themes
EuclidPro enforces a complete separation of template structures from visual styles:
* **Template Structure**: Defines the layout skeleton (grids, containers, placements, accessibility trees, translations, and scaling parameters).
* **Visual Theme**: Inject design styling (color palettes, font families, margins, border designs, shadows, and branding assets).

---

## 2. Core Slide Philosophy

All EuclidPro slide designs must adhere to the following principles:

* **One Slide = One Primary Learning Point**: Each slide must be restricted to a single concept, rule, or action to prevent cognitive overload.
* **Templates are Visual Structures**: Templates own layout geometry and placeholder bounds, containing zero educational or logical routing code.
* **No Educational Logic in Templates**: Scoring calculations, branching rules, and course flow states are managed outside of visual templates.
* **No Orchestration Logic in Templates**: Templates do not choose when to render or what module content to load.
* **Reusable Presentation Containers**: Templates are written to be generic and agnostic of the content topic.
* **Responsive Rendering**: Layouts must dynamically reposition and scale from mobile viewports to large desktop monitors.
* **Translation Support**: Templates must dynamically wrap text and mirror grids for Right-to-Left (RTL) reading directions.
* **Accessibility Support**: Keyboard focus trees, ARIA roles, and screen reader announcements must be baked into every template layout.

---

## 3. Scenario Library Reference

The Scenario Library maps core content structures to visual layout classes. The library includes the following scenario groups:

### Information
* **Purpose**: Present factual knowledge, definitions, and rules.
* **Supported Scenario Types**: Single Concept, Definition Set, Component Breakdown, Classification, Fact List, Rule List.

### Explanation
* **Purpose**: Elaborate on causal relationships, comparative states, and myths.
* **Supported Scenario Types**: Explanation, Cause & Effect, Relationship, Advantages & Disadvantages, Myth vs Reality.

### Process
* **Purpose**: Detail sequential workflows and chronologically ordered tasks.
* **Supported Scenario Types**: Sequential Procedure, Workflow, Decision Process, Inspection Procedure, Emergency Procedure, Escalation Process.

### Visual
* **Purpose**: Present graphical, tabular, and schematic representations.
* **Supported Scenario Types**: Visual Identification, Visual Recognition, Visual Comparison, Diagram Interpretation, Labeling.

### Application
* **Purpose**: Present real-world examples, case studies, and practical lessons.
* **Supported Scenario Types**: Real Example, Case Study, Best Practice, Common Mistake, Lessons Learned, Situation Analysis.

### Behaviour
* **Purpose**: Contrast human actions, compliance rules, and professional standards.
* **Supported Scenario Types**: Do / Don't, Safe Behaviour, Unsafe Behaviour, Professional Conduct, Customer Interaction, Leadership Behaviour.

### Reinforcement
* **Purpose**: Summarize learning materials and highlight critical warnings.
* **Supported Scenario Types**: Summary, Key Takeaways, Critical Reminder, Important Warning, Memory Aid.

### Interaction
* **Purpose**: Engage learners in active recall and understanding checks.
* **Supported Scenario Types**: Knowledge Check, True/False, Match Activity, Sequence Activity, Scenario Decision, Reflection Activity, Reveal Activity, Identification Activity.

### Assessment
* **Purpose**: Verify learner competencies using structured assessment prompts.
* **Supported Scenario Types**: Knowledge Assessment, Recognition Assessment, Procedure Assessment, Decision Assessment, Scenario Assessment, Compliance Assessment.

---

## 4. Learning Templates

EuclidPro includes six locked learning templates:

```
┌─────────────────────────────────┐   ┌─────────────────────────────────┐
│        [T1] Single Focus        │   │            [T2] List            │
│  ┌───────────────────────────┐  │   │  ┌───────────────────────────┐  │
│  │           Media           │  │   │  │   Item 1: Title & text    │  │
│  └───────────────────────────┘  │   │  ├───────────────────────────┤  │
│  Title                          │   │  │   Item 2: Title & text    │  │
│  Body description text block    │   │  ├───────────────────────────┤  │
│                                 │   │  │   Item 3: Title & text    │  │
└─────────────────────────────────┘   └─────────────────────────────────┘
┌─────────────────────────────────┐   ┌─────────────────────────────────┐
│        [T3] Comparison          │   │           [T4] Process          │
│        Title / Main Intro       │   │  ┌──────┐ ┌──────┐ ┌──────┐     │
│  ┌──────────────┐┌──────────────┐│   │  │Step 1│─│Step 2│─│Step 3│     │
│  │ Left Concept ││Right Concept ││   │  └──────┘ └──────┘ └──────┘     │
│  │  - Detail A  ││ - Detail B   ││   │  Step Description Panel         │
│  └──────────────┘└──────────────┘│   │                                 │
└─────────────────────────────────┘   └─────────────────────────────────┘
┌─────────────────────────────────┐   ┌─────────────────────────────────┐
│        [T5] Visual Focus        │   │         [T6] Application        │
│  ┌─────────────────┐ ┌────────┐  │   │  "Quote or Key Observation      │
│  │                 │ │Sidebar │  │   │   block goes here"              │
│  │      Media      │ │        │  │   │  ┌───────────────────────────┐  │
│  │    Container    │ │ Expl-  │  │   │  │ Context / Case Study text │  │
│  │                 │ │ anation│  │   │  └───────────────────────────┘  │
│  └─────────────────┘ └────────┘  │   │   Commentary & Analysis notes   │
└─────────────────────────────────┘   └─────────────────────────────────┘
```

## T1 Single Focus
* **Purpose**: Highlight a single concept, critical reminder, or core definition with maximum prominence.
* **Placeholders**: Title (1), Body text (1), Primary Media container (1), Media caption (1).
* **Supported Content Patterns**: Single quote, single definitions, central graphics.
* **Characteristics**: Layout centers elements, maximizing whitespace around the key asset.
* **Constraints**: Title is limited to 80 characters. Description body is limited to 350 characters.
* **Recommended Usage**: Defining core concepts, presenting warnings, or introducing topics.

## T2 List
* **Purpose**: Group facts, guidelines, or elements of equal structural weight.
* **Placeholders**: Title (1), Intro Text (1), Items List (holding 2 to 5 elements), Item Title (1 per item), Item Body (1 per item), Item Icon (optional, 1 per item).
* **Supported Patterns**: Bullet points, definition grids, key-value icon grids.
* **Item Capacity Rules**: Supports a minimum of 2 items and a maximum of 5 items. Lists containing 6+ items must be segmented across multiple slides.
* **Constraints**: Item Title is limited to 50 characters. Item Body is limited to 150 characters.
* **Recommended Usage**: Rule lists, classifications, component lists.

## T3 Comparison
* **Purpose**: Contrast two concepts, ideas, or lists side-by-side.
* **Placeholders**: Title (1), Left Column Header (1), Right Column Header (1), Left Column Body (1), Right Column Body (1), Left Media (optional, 1), Right Media (optional, 1).
* **Supported Patterns**: Do / Don't rules, Myth vs Reality pairings, advantages/disadvantages comparison.
* **Characteristics**: Symmetrical side-by-side grids.
* **Constraints**: Column Headers are limited to 40 characters. Column Bodies are limited to 250 characters.

## T4 Process
* **Purpose**: Showcase sequential stages, chronologically ordered steps, or workflows.
* **Placeholders**: Title (1), Steps Container (holding 3 to 6 steps), Step Label (1 per step), Step Title (1 per step), Step Body (1 per step).
* **Step Capacity**: Minimum of 3 steps, maximum of 6 steps.
* **Process Segmentation Rules**: Processes containing 7+ steps must be divided into smaller logical phases across multiple slides.
* **Characteristics**: Linear node chain with progress highlights.

## T5 Visual Focus
* **Purpose**: Orient the layout around a diagram, schematic, table, or photograph.
* **Placeholders**: Title (1), Large Media Container (1), Explanatory text sidebar (1), Hotspot coords (optional).
* **Visual Requirements**: Media container must occupy a minimum of 60% of the viewport width in landscape mode.
* **Image Requirements**: Supports vector (SVG) or high-contrast raster files. Alt text tags are mandatory.
* **Characteristics**: Full-bleed media container with scroll-wrap sidebar descriptions.

## T6 Application
* **Purpose**: Present context-rich stories, case studies, or situation analysis.
* **Placeholders**: Title (1), Context paragraph (1), Key Callout Quote box (1), Commentary/Analysis text (1).
* **Supported Patterns**: Case study summaries, best practices in action, lessons learned.
* **Characteristics**: Editorial magazine-style asymmetrical typography layouts.

---

### Final Learning Template Count
The system includes exactly **6** locked learning templates (T1 through T6).

---

## 5. Interaction Templates

EuclidPro includes four locked interaction templates:

## IT1 Selection
* **Purpose**: Validate learner recall through multiple-choice or multi-select options.
* **Supported Interaction Types**: Knowledge Check, True/False, Multiple-choice, Multi-select.
* **Placeholders**: Question prompt (1), Options array (2 to 5 options), Feedback message (1).
* **Characteristics**: Interactive radio or checkbox lists with active focus outlines.
* **Constraints**: Strict limit of 5 options.

## IT2 Matching
* **Purpose**: Pair associated terms, definitions, or categories.
* **Supported Interaction Types**: Key-value pairing, classification sorting.
* **Placeholders**: Keys column (2 to 4 items), Values column (2 to 4 items), Match key mappings, Feedback message (1).
* **Characteristics**: Drag-and-drop or select-and-match interactive layouts.
* **Constraints**: Strict limit of 4 matching pairs.

## IT3 Ordering
* **Purpose**: Sort randomized steps chronologically.
* **Supported Interaction Types**: Sequence sorting, priority ordering.
* **Placeholders**: Items array (3 to 6 items), Correct sequence index array, Feedback message (1).
* **Characteristics**: Draggable list items with step indicators.
* **Constraints**: Strict limit of 6 items.

## IT4 Scenario Decision
* **Purpose**: Present a situation analysis requiring branching decisions.
* **Supported Interaction Types**: Branching situational decision questions.
* **Placeholders**: Scenario context (1), Choices array (2 to 3 choices), Action outcomes mapping (1 per choice), Feedback message (1).
* **Characteristics**: Rich narrative prompt with overlay path outcomes.
* **Constraints**: Strict limit of 3 choices.

---

### Reusable Interaction Components
* **Reflection Component**: Textarea input displaying learner thoughts and revealing model insights upon submission.
* **Reveal Component**: Interactive cards or accordions that expand to reveal underlying text details on user tap.

---

## 6. Template Architecture

Templates declare and manage specific attributes across ten architectural areas:

1. **Core Identity**: Exposes unique ID, template name, version, and type.
2. **Layout Ownership**: Defines structural container divisions, margins, flex alignments, and responsive columns.
3. **Placeholder Ownership**: Sets strict validation parameters (character count bounds, media file type requirements).
4. **Scaling Ownership**: Manages font calculations (`clamp()`), text wrapping, and aspect ratios.
5. **Visual Ownership**: Sets border thickness, paddings, border rounding, and default grid styling (agnostic of color schemes).
6. **Animation Ownership**: Controls entry fades, hover shifts, and transition timings.
7. **Accessibility Ownership**: Maps DOM focus order, ARIA roles, tab indexes, and image alt bindings.
8. **Translation Ownership**: Realigns layout elements for Right-to-Left (RTL) locales and padding buffers.
9. **Validation Ownership**: Rejects inputs exceeding character limits or item count rules before compilation.
10. **Editability Ownership**: Exposes input fields and properties to editing interfaces.

---

## 7. Responsive Design Architecture

Layouts dynamically map placeholders depending on screen size and rotation:

* **Portrait Layouts (Mobile)**:
  * Grids collapse into vertical flex stacks.
  * Sidebars wrap underneath media files.
  * Margins collapse from `32px` to `16px`.
* **Landscape Layouts (Desktop/Tablet)**:
  * Employs multi-column grids (side-by-side columns).
  * Lock layouts to a maximum content width of `1440px`.
* **Shared Component Ownership**: Both orientations bind to the same data placeholders.
* **Responsive Rendering Principles**:
  * Viewports must never scroll horizontally.
  * Font sizes scale fluidly using viewport units (`vw`).
* **Viewport Adaptation Philosophy**:
  * **Same content. Same placeholders. Different arrangement.** Layouts adapt their geometry, but never add or discard raw content.

---

## 8. Theme Compatibility

Styles are cleanly separated from structural template rendering:

* **Templates define**:
  * Structure & Grids
  * Placeholders
  * Scaling limits
  * CSS Animation keyframes
  * Accessibility mappings
* **Themes define**:
  * Background and text colors (solid matte colors)
  * Font families
  * Borders (colors, styles)
  * Shadows and overlays
  * Branding marks

### Fixed Structure Principle
Template structures remain fixed regardless of theme. Changing a theme modifications color tokens and typography, but never alters column counts, step quantities, or placeholder positions.

### Future Theme Support
All color, border, and typography declarations are bound to global CSS variables, allowing seamless hot-swapping of styling themes.

---

## 9. Accessibility Standards

All template layouts must support accessibility out of the box:

* **WCAG 2.2 AA**: Contrast ratios must meet a minimum of 4.5:1 for standard text and 3:1 for large text.
* **Contrast Requirements**: Use solid, high-contrast matte colors with no visual gradients.
* **Focus Order**: Interactive elements must tab sequentially matching the visual LTR reading flow.
* **Keyboard Support**: Elements are accessible via `Tab` and activated via `Space` or `Enter`.
* **Touch Targets**: All touch buttons must meet the minimum size boundary of `44px x 44px`.
* **Screen Reader Support**: Use semantic tags (`main`, `header`, `aside`) and bind `aria-expanded` and `aria-live` parameters.

---

## 10. Translation Architecture

Templates support localized content rendering without structural modifications:

* **Translation Placeholders**: No learner-facing text strings are hardcoded in the templates. Text binds to localized keys.
* **Language Independence**: Font scaling handles language density variance.
* **RTL Support**: Automatic flipping of layout directions (flex-row becomes flex-row-reverse) when the DOM `dir="rtl"` attribute is active.
* **LTR Support**: Default left-to-right alignment.
* **Language Scaling**: Container grids allocate a minimum of 30% width buffers to prevent overflows when translating into longer languages.

---

## 11. Scaling Architecture

Scaling parameters manage layout fidelity:

* **Character Scaling**: Text nodes use automatic wrapping, preventing clipping.
* **Font Scaling**: CSS `clamp(min, preferred, max)` scales font sizes dynamically based on viewport width (`vw`).
* **Dynamic Item Scaling**: Grid cards and rows adjust height proportionally to item counts.
* **Image Scaling**: Media containers utilize `object-fit: contain` or `object-fit: cover` to preserve media aspect ratios.
* **Icon Scaling**: Icons scale relative to font-sizes (`rem`/`em`).
* **Viewport Scaling**: Layout grids stretch up to a max container boundary of `1440px`, centering on larger viewports.

---

## 12. Validation Rules

All slide structures undergo compilation-stage validation:

| Boundary Class | Validation Rule | Penalty / Action |
| --- | --- | --- |
| **Required Placeholders** | Every placeholder declared by the template must contain valid data. | Reject compile |
| **Character Limits** | Title <= 80 chars. Body <= 350 chars. Step Title <= 50 chars. | Reject compile |
| **Item Limits** | Lists limited to 2-5 items. Steps limited to 3-6 steps. | Reject compile |
| **Translation Completeness**| Localized strings maps must possess matching keys. | Fallback to default locale |
| **Accessibility Validation** | Alt tags must exist on images; ARIA labels on buttons. | Warn compiler |
| **Layout Validation** | Text scaling must not trigger horizontal overflow. | Reject compile |

---

## 13. Locked Design Rules

The following layout rules are locked in the EuclidPro slide system:

1. **One Slide = One Primary Learning Point**: Restrict each slide to a single learning statement.
2. **Templates are Visual Structures**: Separate layout schemas from educational rules.
3. **Visual Slides Require Explanatory Support**: Graphical layouts (T5) require sidebars or text descriptions.
4. **Complex Processes Must Be Segmented**: Process templates (T4) are capped at a maximum of 6 steps.
5. **Templates Must Remain Responsive**: Horizontal scrolls are forbidden; layouts must scale fluidly.
6. **Templates Must Remain Theme-Independent**: Bind all colors and fonts to swap-ready CSS variables.
7. **Accessibility-First**: Enforce WCAG 2.2 AA compliant focus lines and touch grids.
8. **Translation-Ready**: Use dynamic locale placeholder mappings.
9. **Mobile-First Layouts**: Stack columns vertically on viewports under `768px`.
10. **No Hardcoded Learner-Facing Text**: Exclude all literal learner strings from template definitions.
