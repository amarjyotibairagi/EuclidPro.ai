# Food Safety Content Quality Evaluation

## 1. Identified Course

- Course name: Food Safety
- Generated module name: Advanced Food Safety Management and Inspection
- Created at: 2026-06-16T06:59:21.673Z
- Approximate local time requested: 2026-06-16 09:59 GMT+3
- Module blueprint id: bp-1781593161673-cn3uh
- Slide blueprint id: sb-1781593189963-qfj7d
- Slide runtime id: sr-1781593319131-mj6dq
- Stage 1 model: gemini-3.1-pro-preview
- Stage 3 model: gemini-3.5-flash

## 2. Executive Finding

The SME concern is justified.

The generation is not a simple rendering or formatting issue. The problem starts with an under-specified input, becomes wider in Stage 1, and becomes structurally unstable in Stage 3.

The course produced a complete 40-slide runtime, but the content quality is likely to feel scattered because the pipeline allowed a very short input to expand into a broad advanced inspector course covering HACCP validation, ISO 22000 auditing, Qatar regulation, risk-based inspection, non-conformity writing, RCA, CAPA, sampling, and scenario judgment. Those are all related, but they are not held together by a strong operational learning objective, a reference document, or a strict stage-to-stage preservation rule.

## 3. Original Input Payload

The stored Stage 1 input was:

```json
{
  "title": "Food Safety",
  "targetCompetencyIds": [],
  "jurisdiction": "qatar, international",
  "industry": "hospitality",
  "targetAudience": "food inspectors",
  "operationalArea": "opertional staff",
  "complexityLevel": "Advanced",
  "creatorInstructions": "ISO 22000\nHACCP"
}
```

Important observations:

- The course title is very broad: `Food Safety`.
- The creator instructions are only two terms: `ISO 22000` and `HACCP`.
- No reference document text, PDF content, excerpts, checklist, SOP, or source outline is present in the stored input.
- The target audience is `food inspectors`, but the operational area says `opertional staff`, including a typo.
- The jurisdiction says `qatar, international`, but no actual Qatar regulatory excerpt or authority document is attached.
- The complexity is `Advanced`, which encourages broad and deep decomposition.

This input is not enough to reliably produce a focused, SME-approved course unless the orchestrator is deliberately conservative.

## 4. Stage 1 Evaluation: Module Orchestrator

### Stage 1 Output

Stage 1 generated one broad module:

`Advanced Food Safety Management and Inspection`

with 5 topics:

1. Advanced Hazard Analysis and HACCP Validation
2. ISO 22000:2018 FSMS in Hospitality
3. Navigating Qatar and International Regulations
4. Risk-Based Inspection and Auditing Techniques
5. Non-Conformity Management and Root Cause Analysis

### What Stage 1 Did Well

- It correctly recognized ISO 22000 and HACCP as central.
- It targeted an advanced audience rather than basic food handlers.
- It aligned the course toward inspection, audit, FSMS, RCA, CAPA, and evidence gathering.
- It avoided basic food hygiene topics, which is appropriate for an advanced inspector audience.

### Stage 1 Quality Problems

1. The scope is too broad for the input.

   From just `Food Safety`, `ISO 22000`, and `HACCP`, the model expanded into a large advanced inspection curriculum. That may be plausible, but it is not safely grounded.

2. Qatar regulatory coverage was inferred, not sourced.

   The output mentions Qatar Ministry of Public Health, local municipality regulations, Codex, and local/international alignment. Some of that may be useful, but the payload does not include source material for those specific regulatory claims.

3. Course duration is unrealistic.

   The module estimated 85 minutes for advanced HACCP validation, ISO 22000 auditing, Qatar/international regulation, risk-based inspections, RCA, and CAPA. That is too compressed for the breadth and complexity of the topics.

4. Audience and operational context are mixed.

   The target audience is `food inspectors`, but the operational area is `operational staff`. Stage 1 turned the course into an advanced inspector/auditor course while also referencing operational staff. This creates an unstable learner profile.

5. The output is more like a certification/auditor module than a focused training course.

   It has many strong pieces, but it lacks a single clear use case such as "how a Qatar hospitality food inspector conducts an ISO 22000/HACCP inspection."

### Stage 1 Judgment

Stage 1 is coherent but over-expanded. It created a defensible advanced outline, but not a tightly bounded course. This is the first point where scattered information begins.

## 5. Stage 2 Evaluation: Slide Orchestrator

### Stage 2 Output

Stage 2 produced 40 slide blueprints:

- HACCP validation: 8 slides
- ISO 22000 FSMS integration: 10 slides
- Qatar/international regulation: 6 slides
- Risk-based inspection: 9 slides
- Non-conformity/CAPA: 7 slides

### What Stage 2 Did Well

- It created a complete slide plan across all Stage 1 topics.
- It used a reasonable mix of learning and interaction templates.
- It included interactions for classification, decision-making, prioritization, and scenario judgment.
- It mostly kept each topic internally coherent.

### Stage 2 Quality Problems

1. The slide count is high for the original input.

   Forty slides is not wrong for an advanced course, but it is large compared to the very thin creator input.

2. The course is divided by technical subject area, not by inspection workflow.

   The result reads like a knowledge taxonomy:

   - HACCP validation
   - ISO 22000
   - Qatar regulations
   - Risk-based inspection
   - CAPA

   A more practical inspector course would likely follow a field workflow:

   - prepare inspection
   - review documents
   - inspect process flow
   - classify controls
   - collect evidence
   - identify non-conformity
   - evaluate CAPA
   - report findings

3. Topic overlap appears in the slide plan.

   RCA/CAPA appears in both:

   - ISO 22000 FSMS integration
   - Risk-based inspection
   - Non-conformity/CAPA

   This makes the later course feel repetitive and scattered.

4. Some slides are conceptually useful but may be too abstract.

   Examples:

   - `Visualizing the OPRP and CCP Decision Logic`
   - `Advanced Sampling Protocols`
   - `Handling Disputed Audit Findings`

   These may be valid, but without reference material or a field scenario, they feel like standalone fragments.

### Stage 2 Judgment

Stage 2 is structurally complete but not sufficiently curated. It amplified Stage 1's broad scope into 40 slides and did not impose a strong learner journey. This is the second point where scattered information becomes visible.

## 6. Stage 3 Evaluation: Slide Runtime Generation

### Stage 3 Output

Stage 3 generated 40 runtime slides.

This is a complete runtime set, not a partial generation.

### What Stage 3 Did Well

- It produced complete runtime content for all 40 slides.
- It generated plausible inspector-level content.
- It included interactions and case-based material.
- It produced media intent and resolved Pexels images without duplicate Pexels IDs.

### Critical Stage 3 Problems

1. Stage 3 did not preserve the Stage 2 slide plan.

   Only 2 of the 40 Stage 2 slide IDs appear unchanged in Stage 3:

   - `qatar_regs_dual_landscape`
   - `risk_based_vs_checklist`

   This means Stage 3 did not simply hydrate Stage 2. It effectively replanned many slide identities and titles.

2. Stage 3 changed slide counts by topic.

   Stage 2:

   - HACCP validation: 8 slides
   - Risk-based inspection: 9 slides

   Stage 3:

   - HACCP validation: 9 slides
   - Risk-based inspection: 8 slides

   That is a contract-level content drift. Even if total slide count remained 40, topic coverage changed.

3. Stage 3 changed the slide order within topics.

   In several topics, interactions appear after different conceptual slides than Stage 2 planned. This weakens reviewability because a user reviewing Stage 2 is not guaranteed the same runtime learning path.

4. Stage 3 replaced several Stage 2 slide concepts.

   Examples:

   - Stage 2 planned `Advanced Sampling Protocols`; Stage 3 produced no clearly equivalent standalone advanced sampling slide.
   - Stage 2 planned `Case Study: Auditing a Doha Luxury Hotel Kitchen`; Stage 3 replaced this with a regulatory conflict interaction and did not retain the same case study.
   - Stage 2 planned `Interactive Scenario Handling Disputed Audit Findings`; Stage 3 replaced it with `Interactive: Assessing CAPA Adequacy`.

5. Stage 3 introduced new cases and claims without visible source grounding.

   Examples include:

   - Doha luxury hotel case studies
   - Qatar municipality/MoPH framing
   - named audit-style scenarios

   These may be plausible, but the stored input does not contain source content supporting them.

6. Some runtime slides are very dense.

   Several interaction slides exceed 250-300 content words in the JSON content body. That is high for slide-based training and may feel heavy in PC/tablet previews.

7. Some visuals are not semantically reliable.

   The image IDs are not duplicated, which is good. But the media resolution is broad and sometimes likely generic because image intent was expanded from generated text rather than grounded source media.

### Stage 3 Judgment

Stage 3 is the largest technical quality issue. It should have hydrated the approved Stage 2 plan. Instead, it behaved partly like a second slide planner. This makes the final output difficult for SMEs to trust because review at Stage 2 does not fully control Stage 3.

## 7. Where Content Drift Starts

The drift starts in Stage 1 and becomes severe in Stage 3.

### Drift chain

1. Input is too thin and broad.
2. Stage 1 expands it into an advanced, multi-domain inspector/auditor curriculum.
3. Stage 2 creates many slides but lacks a single operational inspection storyline.
4. Stage 3 rewrites slide identities, changes topic distribution, and introduces new content paths.

This explains the SME feedback about deviation and scattered information.

## 8. Root Causes

### Root Cause 1: Missing reference grounding

The user mentioned a PDF, but the stored Stage 1 payload does not contain PDF text, filename, document summary, selected excerpts, or source citations.

If the PDF was uploaded or downloaded elsewhere, it did not become part of the generation input preserved in `module_blueprints.input_json`.

### Root Cause 2: Course title too generic

`Food Safety` is too broad. For an advanced course, the orchestrator needs the exact scope, for example:

`Advanced ISO 22000 and HACCP Inspection for Qatar Hospitality Food Inspectors`

### Root Cause 3: Conflicting learner profile

`food inspectors` and `operational staff` imply different training needs.

Food inspectors need audit evidence, regulatory interpretation, and non-conformity judgment.

Operational staff need task execution, hygiene controls, CCP monitoring, and escalation.

The generated course blends both.

### Root Cause 4: Stage 3 not contract-locked to Stage 2

Stage 3 should preserve:

- slideId
- topicId
- slideSequence
- templateId
- title/slideTitle unless explicitly edited
- learningPoint
- mandatoryCoverage

It did not.

### Root Cause 5: No quality gate for content continuity

There appears to be no strict post-generation check comparing Stage 3 runtime slides against Stage 2 slide blueprints for:

- missing slide IDs
- extra slide IDs
- changed topic counts
- changed ordering
- topic coverage drift
- repeated or newly introduced concepts

## 9. Recommended Corrections

### Immediate Fixes

1. Add a Stage 3 preservation validator.

   Stage 3 should fail or regenerate if:

   - any Stage 2 slideId is missing
   - any new slideId appears
   - topicId changes
   - templateId changes
   - slideSequence changes
   - slide count per topic changes

2. Update Stage 3 prompt.

   The prompt must say:

   - Do not plan new slides.
   - Do not rename slides.
   - Do not change slide IDs.
   - Do not change slide order.
   - Only populate the approved content payload for the given template.

3. Require reference material to be represented in Stage 1 input.

   If a PDF is uploaded, store at least:

   - filename
   - extracted text summary
   - key excerpts
   - document-derived requirements
   - source labels for generated claims

4. Add a pre-generation input warning.

   If title is broad and creator instructions are short, warn the user that output may be broad unless they provide objective, audience, and reference details.

5. Normalize typos and conflicting audience context before Stage 1.

   Example:

   - `opertional staff` should become `operational staff`
   - the UI should ask whether the course is for inspectors or operational staff if both appear.

### Product/UX Fixes

1. Add a "course intent confirmation" step after Stage 1.

   Before approving modules, show:

   - target learner
   - actual course scope
   - excluded areas
   - assumed prior knowledge
   - generated title

2. Ask the user to choose a course spine.

   For this course, possible spines:

   - ISO 22000 auditor course
   - HACCP validation course
   - Qatar hospitality inspection course
   - operational food safety course

3. Add SME review questions.

   After Stage 1:

   - Is this for inspectors or food handlers?
   - Should Qatar regulations be covered as a full topic or only as examples?
   - Should CAPA/RCA be included or deferred to another module?
   - Should the course be audit-focused or operations-focused?

## 10. Final Assessment

This generation is technically complete but pedagogically unstable.

The strongest issue is not schema validity. The strongest issue is stage alignment and source grounding.

Stage 1 produced an expansive advanced curriculum from a thin input. Stage 2 turned that into a large 40-slide plan. Stage 3 then drifted from the approved slide plan by changing slide IDs, titles, ordering, and topic distribution.

For SME-quality output, the pipeline must make Stage 1 more conservative when inputs are vague and make Stage 3 strictly obedient to Stage 2.

