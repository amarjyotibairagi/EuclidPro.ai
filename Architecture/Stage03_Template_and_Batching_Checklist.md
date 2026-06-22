# Stage 03, Media, and Template Rendering Checklist

## 1. Pipeline Ownership

### Stage 01: Module Orchestrator
- Produces Module Blueprint JSON.
- Owns module/topic decomposition only.
- Does not generate slides, runtime content, assessments, or media.

### Stage 02: Slide Orchestrator
- Produces Slide Blueprint JSON.
- Owns slide planning, learning points, sequencing, interaction intent, and blueprint-level image intent references.
- Stage 02 image intent is reference-only. It should describe broad visual need and required bindings, not final media search wording.
- Does not generate final slide body text, renderable payloads, actual media, quizzes, or player data.

### Stage 03: Slide Runtime Generation
- Produces renderable slide runtime content.
- Owns final slide content payloads.
- Owns final runtime image intent because final content determines the most appropriate visual.
- Derives final media-search keywords and descriptions from generated slide content, with Stage 02 image intent used only as a fallback/reference.
- Resolves media after final image intent is available.
- Must avoid repeated media across adjacent or same-course slides where possible.

## 2. Model Call Strategy

### Current Issue
- One Gemini call per slide increases latency, API traffic, and the chance of quota pressure.

### Target Direction
- Keep human review between Stage 02 and Stage 03.
- Generate Stage 03 content in batches, preferably per module or bounded slide group.
- Preserve schema validation per slide after a batch response is returned.
- Keep progress visible at batch and slide level.

### Recommended Batch Boundary
- Default: one module per Stage 03 batch.
- Fallback: split large modules into bounded slide groups when prompts or responses become too large.
- Avoid a single full-course call unless the course is small.

## 3. Media Uniqueness

### Current Issue
- Repeated images appear because generic queries reuse the same first provider result.

### Fix Strategy
- Track already selected provider asset IDs during a runtime generation.
- Request multiple candidate assets per query.
- Prefer the first unused candidate.
- Fetch an additional page when all first-page candidates were already used.
- Fall back gracefully if no unique asset is available.

## 4. Template Rendering Fixes

### T2 List
- Center an odd final card in a two-column layout.
- Reduce empty space for low-content slides.
- Improve text sizing by content density without viewport-based font scaling.
- Keep card layout stable in PC and tablet simulation.

### T4 Process
- Keep process cards equal-height while avoiding large internal voids.
- Vertically center content inside cards.
- Avoid stretching body text areas just to fill space.
- Preserve locked template limits.

### IT2 Matching
- Ensure selected/matched button labels remain visible in light and dark modes.
- Do not rely on foreground colors that can blend with selected backgrounds.

### IT4 Scenario Decision
- Ensure selected answer labels remain visible in light and dark modes.
- Preserve correctness feedback while keeping readable text contrast.

## 5. Implementation Checklist

- [x] Confirm Stage 03 currently generates one slide per model call.
- [x] Confirm Stage 03 already performs media resolution.
- [x] Confirm repeated images are caused by always selecting the first provider result.
- [x] Add per-generation media de-duplication.
- [x] Improve T2 visual density and odd-card alignment.
- [x] Improve T4 card density and vertical alignment.
- [x] Fix IT2 selected-state contrast.
- [x] Fix IT4 selected-state contrast.
- [x] Plan Stage 03 batched generation as a separate backend behavior change.

## 6. Deferred Backend Change: Stage 03 Batching

Stage 03 batching should be implemented as a dedicated backend pass because the current service uses slide-level:

- progress tracking
- retry correction prompts
- schema validation
- fallback repair
- interaction grounding
- failure reporting

The safe next implementation is to add a module-batch generator that:

- sends one request per module or bounded slide group
- requires an array of slide runtime payloads in the response
- validates each slide payload independently
- preserves per-slide fallback repair when one item in a batch fails
- reports progress at both batch and slide level
- keeps interactions grounded in already generated learning content
