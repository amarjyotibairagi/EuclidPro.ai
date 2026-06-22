# EuclidPro Slide Runtime Contract

Status: architecture contract only  
Version: 1.0.0  
Scope: Course -> Module -> Slide runtime JSON contracts  

This document defines the runtime JSON architecture used by EuclidPro slides. It is written so TypeScript interfaces, validators, and fixture data can be implemented directly from it.

This document does not define AI generation, orchestration, backend APIs, database persistence, player behavior, or rendering logic.

---

## 1. Runtime Hierarchy

EuclidPro runtime content is organized as:

```text
Course
+-- Module
    +-- Slide
```

### 1.1 Course

The Course is the top-level learning product delivered to a learner or assigned cohort.

Course owns:

* Course identity.
* Module ordering.
* Course-level title and summary.
* Course-level learning objectives.
* Course-level completion policy references.
* Course-level export package boundaries.

Course does not own:

* Slide template structure.
* Slide visual appearance.
* Slide generated content.
* Slide image recommendations.
* Assessment question generation.

Recommended course runtime shape:

```json
{
  "courseId": "course-workplace-safety-001",
  "title": "Workplace Safety Essentials",
  "summary": "Foundational safety training for general workplace operations.",
  "moduleIds": ["module-safety-basics-001", "module-reporting-001"],
  "modules": []
}
```

### 1.2 Module

The Module is a sequence of slides grouped under a specific learning outcome.

Module owns:

* Module identity.
* Parent course reference.
* Slide ordering.
* Module-level title and learning objective.
* Module assessment handoff boundary.
* Module-level progress grouping.

Module does not own:

* Course assignment state.
* Learner progress state.
* Renderer implementation.
* Template structure.

Recommended module runtime shape:

```json
{
  "moduleId": "module-safety-basics-001",
  "courseId": "course-workplace-safety-001",
  "title": "Safety Basics",
  "learningObjective": "Identify common workplace safety expectations before beginning operational tasks.",
  "slideIds": ["slide-safety-basics-001", "slide-safety-basics-002"],
  "slides": []
}
```

### 1.3 Slide

The Slide is the smallest authored runtime learning unit.

Slide owns:

* Template selection.
* Slide title.
* One primary learning point.
* Content payload mapped to the selected template.
* Image recommendation intent.
* Icon recommendation intent.
* Assessment coverage handoff.

Slide does not own:

* Template geometry.
* Visual theme or appearance.
* Player navigation state.
* Learner answer state.
* Assessment question creation.
* Background decorative artifacts.

---

## 2. Base Slide Contract

Every learning and interaction slide must implement the base slide contract.

```json
{
  "slideId": "slide-safety-basics-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "learning",
  "templateId": "T1",
  "title": "Stop Work Authority",
  "learningPoint": "Every worker may pause a task when a serious risk is observed.",
  "learningImportance": "critical",
  "contentIntent": "Define the right to stop unsafe work before continuing an operation.",
  "content": {},
  "imageIntent": [],
  "iconIntent": [],
  "assessmentCoverage": []
}
```

### 2.1 Field Definitions

| Field | Type | Required | Purpose |
| --- | --- | --- | --- |
| `slideId` | string | Yes | Stable unique identifier for the slide. Must remain stable across translation, analytics, export, and player sessions. |
| `moduleId` | string | Yes | Parent module reference. A slide must belong to exactly one module. |
| `slideType` | `"learning" \| "interaction"` | Yes | Determines whether the payload uses a learning template (`T1`-`T6`) or interaction template (`IT1`-`IT4`). |
| `templateId` | string | Yes | Locked template identifier. Must be one of `T1`, `T2`, `T3`, `T4`, `T5`, `T6`, `IT1`, `IT2`, `IT3`, `IT4`. |
| `title` | string | Yes | Display heading mapped to the title placeholder of the selected template where applicable. |
| `learningPoint` | string | Yes | Single primary concept, rule, action, or decision the slide is intended to teach. |
| `learningImportance` | `"critical" \| "high" \| "medium" \| "low"` | Yes | Importance level used by later sequencing, review weighting, and assessment coverage prioritization. |
| `contentIntent` | string | Yes | Authoring/generation instruction describing what the slide content is trying to express. This is not rendered as learner-facing copy unless explicitly mapped into `content`. |
| `content` | object | Yes | Template-specific runtime payload. Shape depends on `templateId`. |
| `imageIntent` | `ImageIntent[]` | Yes | Template-independent image recommendation instructions. Empty array when no image is needed. |
| `iconIntent` | `IconIntent[]` | Yes | Template-independent icon recommendation instructions. Empty array when no icons are needed. |
| `assessmentCoverage` | `AssessmentCoverage[]` | Yes | Structured handoff for later assessment generation. Empty array only when the slide should not contribute assessment coverage. |

### 2.2 Runtime Type Discriminators

`slideType` and `templateId` must be compatible.

```text
learning    -> T1, T2, T3, T4, T5, T6
interaction -> IT1, IT2, IT3, IT4
```

### 2.3 Base Slide Character Limits

| Field | Limit |
| --- | --- |
| `slideId` | 100 characters |
| `moduleId` | 100 characters |
| `title` | 80 characters unless a stricter template-specific rule exists |
| `learningPoint` | 240 characters |
| `contentIntent` | 320 characters |

---

## 3. Learning Slide Contracts

Learning slides use templates `T1` through `T6`.

### 3.1 T1 Single Focus

Use T1 for one dominant concept, reminder, definition, or warning.

Required content fields:

* `body`

Optional content fields:

* `category`
* `caption`

Placeholder mapping:

| Template Placeholder | Runtime Source |
| --- | --- |
| `PH_TITLE` | `title` |
| `PH_BODY` | `content.body` |
| `PH_MEDIA` | `imageIntent[]` entry where `binding` is `"PH_MEDIA"` and `required` is `true` |
| `PH_CAPTION` | `content.caption` |

Validation:

* `title` max 80 characters.
* `content.body` max 350 characters.
* `content.caption` max 100 characters.
* `imageIntent` must contain a required `PH_MEDIA` binding for render-ready T1 slides.

Example:

```json
{
  "slideId": "slide-stop-work-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "learning",
  "templateId": "T1",
  "title": "Stop Work Authority",
  "learningPoint": "Every worker may pause a task when a serious risk is observed.",
  "learningImportance": "critical",
  "contentIntent": "Introduce stop work authority as a simple, memorable rule.",
  "content": {
    "category": "Core Rule",
    "body": "If a task appears unsafe, pause the activity, notify the responsible lead, and resume only when the hazard is controlled.",
    "caption": "Use this rule before work continues."
  },
  "imageIntent": [
    {
      "binding": "PH_MEDIA",
      "required": true,
      "keywords": ["pause work", "workplace safety", "hazard control"],
      "description": "A clean workplace scene showing a worker calmly pausing an unsafe task.",
      "style": "professional training illustration",
      "orientation": "landscape"
    }
  ],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Stop work authority",
      "importance": "critical",
      "coverageReason": "Learners must know they can pause unsafe work before continuing."
    }
  ]
}
```

### 3.2 T2 List

Use T2 for grouped facts, rules, classifications, or equally weighted items.

Required content fields:

* `items`

Optional content fields:

* `intro`

Item fields:

* `itemId`
* `itemTitle`
* `itemBody`

Placeholder mapping:

| Template Placeholder | Runtime Source |
| --- | --- |
| `PH_TITLE` | `title` |
| `PH_INTRO` | `content.intro` |
| `PH_ITEMS` | `content.items[]` |
| `PH_ITEMS.itemTitle` | `content.items[].itemTitle` |
| `PH_ITEMS.itemBody` | `content.items[].itemBody` |
| `PH_ITEMS.itemIcon` | `iconIntent[]` entry with matching `binding` |

Validation:

* `content.items` min 2, max 5.
* `itemTitle` max 50 characters.
* `itemBody` max 150 characters.
* `title` max 80 characters.
* Lists with 6+ items must be split across multiple slides.

Example:

```json
{
  "slideId": "slide-reporting-signals-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "learning",
  "templateId": "T2",
  "title": "When to Report a Concern",
  "learningPoint": "Report conditions that could harm people, equipment, or continuity of work.",
  "learningImportance": "high",
  "contentIntent": "List the common signals that require reporting.",
  "content": {
    "intro": "Use these signals to decide when a concern should be raised.",
    "items": [
      {
        "itemId": "item-unsafe-condition",
        "itemTitle": "Unsafe condition",
        "itemBody": "A physical condition that could cause injury or damage."
      },
      {
        "itemId": "item-missing-control",
        "itemTitle": "Missing control",
        "itemBody": "A required safeguard, approval, or check is absent."
      },
      {
        "itemId": "item-near-miss",
        "itemTitle": "Near miss",
        "itemBody": "An incident almost occurred and should be reviewed."
      }
    ]
  },
  "imageIntent": [],
  "iconIntent": [
    {
      "binding": "item-unsafe-condition",
      "keywords": ["warning", "hazard", "alert"],
      "category": "safety",
      "style": "outline"
    },
    {
      "binding": "item-missing-control",
      "keywords": ["shield", "check", "control"],
      "category": "compliance",
      "style": "outline"
    }
  ],
  "assessmentCoverage": [
    {
      "topic": "Reportable conditions",
      "importance": "high",
      "coverageReason": "Learners must identify which situations need reporting."
    }
  ]
}
```

### 3.3 T3 Comparison

Use T3 to compare two concepts, behaviors, categories, or rule sets.

Required content fields:

* `left.header`
* `left.body`
* `right.header`
* `right.body`

Optional content fields:

* `left.caption`
* `right.caption`

Placeholder mapping:

| Template Placeholder | Runtime Source |
| --- | --- |
| `PH_TITLE` | `title` |
| `PH_LEFT_HEADER` | `content.left.header` |
| `PH_LEFT_BODY` | `content.left.body` |
| `PH_LEFT_MEDIA` | `imageIntent[]` entry where `binding` is `"PH_LEFT_MEDIA"` |
| `PH_RIGHT_HEADER` | `content.right.header` |
| `PH_RIGHT_BODY` | `content.right.body` |
| `PH_RIGHT_MEDIA` | `imageIntent[]` entry where `binding` is `"PH_RIGHT_MEDIA"` |

Validation:

* `left.header` and `right.header` max 40 characters.
* `left.body` and `right.body` max 250 characters.
* Optional media entries must include alt-ready descriptions through `imageIntent.description`.

Example:

```json
{
  "slideId": "slide-action-vs-delay-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "learning",
  "templateId": "T3",
  "title": "Act Early vs Delay",
  "learningPoint": "Early reporting reduces risk before a concern becomes an incident.",
  "learningImportance": "high",
  "contentIntent": "Compare the outcome of early action with delayed reporting.",
  "content": {
    "left": {
      "header": "Act Early",
      "body": "Pause, report, and confirm controls before the situation escalates."
    },
    "right": {
      "header": "Delay",
      "body": "Waiting can allow a minor concern to become a serious event."
    }
  },
  "imageIntent": [],
  "iconIntent": [
    {
      "binding": "PH_LEFT_HEADER",
      "keywords": ["check", "early action"],
      "category": "action",
      "style": "outline"
    },
    {
      "binding": "PH_RIGHT_HEADER",
      "keywords": ["clock", "delay"],
      "category": "status",
      "style": "outline"
    }
  ],
  "assessmentCoverage": [
    {
      "topic": "Early reporting behavior",
      "importance": "high",
      "coverageReason": "Learners should distinguish immediate action from delayed response."
    }
  ]
}
```

### 3.4 T4 Process

Use T4 for sequential procedures, workflows, or chronological actions.

Required content fields:

* `steps`

Step fields:

* `stepId`
* `stepLabel`
* `stepTitle`
* `stepBody`

Placeholder mapping:

| Template Placeholder | Runtime Source |
| --- | --- |
| `PH_TITLE` | `title` |
| `PH_STEPS` | `content.steps[]` |
| `PH_STEPS.stepLabel` | `content.steps[].stepLabel` |
| `PH_STEPS.stepTitle` | `content.steps[].stepTitle` |
| `PH_STEPS.stepBody` | `content.steps[].stepBody` |

Validation:

* `steps` min 3, max 6.
* `stepLabel` max 10 characters.
* `stepTitle` max 50 characters.
* `stepBody` max 200 characters.
* Processes with 7+ steps must be segmented across multiple slides.

Example:

```json
{
  "slideId": "slide-reporting-process-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "learning",
  "templateId": "T4",
  "title": "Report a Concern",
  "learningPoint": "A concern should be reported through a clear sequence of observation, pause, notify, and confirm.",
  "learningImportance": "critical",
  "contentIntent": "Explain the basic reporting workflow as ordered steps.",
  "content": {
    "steps": [
      {
        "stepId": "step-observe",
        "stepLabel": "01",
        "stepTitle": "Observe",
        "stepBody": "Identify the condition, behavior, or change that creates risk."
      },
      {
        "stepId": "step-pause",
        "stepLabel": "02",
        "stepTitle": "Pause",
        "stepBody": "Stop the affected activity when continuing could create harm."
      },
      {
        "stepId": "step-notify",
        "stepLabel": "03",
        "stepTitle": "Notify",
        "stepBody": "Inform the responsible person using the approved reporting channel."
      },
      {
        "stepId": "step-confirm",
        "stepLabel": "04",
        "stepTitle": "Confirm",
        "stepBody": "Resume only when the required control or decision is confirmed."
      }
    ]
  },
  "imageIntent": [],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Reporting sequence",
      "importance": "critical",
      "coverageReason": "The module assessment should verify the order of reporting actions."
    }
  ]
}
```

### 3.5 T5 Visual Focus

Use T5 for diagrams, photographs, schematics, maps, tables, or visual identification.

Required content fields:

* `sidebarBody`

Optional content fields:

* `sidebarTitle`
* `hotspots`

Hotspot fields:

* `hotspotId`
* `coordsX`
* `coordsY`
* `hotspotText`

Placeholder mapping:

| Template Placeholder | Runtime Source |
| --- | --- |
| `PH_TITLE` | `title` |
| `PH_MEDIA` | `imageIntent[]` entry where `binding` is `"PH_MEDIA"` and `required` is `true` |
| `PH_SIDEBAR_TITLE` | `content.sidebarTitle` |
| `PH_SIDEBAR_BODY` | `content.sidebarBody` |
| `PH_HOTSPOTS` | `content.hotspots[]` |

Validation:

* `imageIntent` must contain a required `PH_MEDIA` binding.
* `sidebarTitle` max 50 characters.
* `sidebarBody` max 400 characters.
* `hotspotText` max 100 characters.
* `coordsX` and `coordsY` must be numbers from 0 to 100, representing percentage coordinates within the media bounds.

Example:

```json
{
  "slideId": "slide-control-map-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "learning",
  "templateId": "T5",
  "title": "Recognize Control Points",
  "learningPoint": "Visual control points help workers identify where checks or approvals are required.",
  "learningImportance": "medium",
  "contentIntent": "Show a visual example of key control points in a generic work area.",
  "content": {
    "sidebarTitle": "Control point cues",
    "sidebarBody": "Look for labels, barriers, access boundaries, or status indicators that define where a check is required.",
    "hotspots": [
      {
        "hotspotId": "hotspot-boundary",
        "coordsX": 32.5,
        "coordsY": 48.2,
        "hotspotText": "Boundary marker showing where access changes."
      },
      {
        "hotspotId": "hotspot-status",
        "coordsX": 68.1,
        "coordsY": 41.4,
        "hotspotText": "Status marker showing whether work may continue."
      }
    ]
  },
  "imageIntent": [
    {
      "binding": "PH_MEDIA",
      "required": true,
      "keywords": ["work area control points", "labels", "barriers"],
      "description": "A generic training diagram showing a work area with visible control points, labels, and access boundaries.",
      "style": "clean technical diagram",
      "orientation": "landscape"
    }
  ],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Visual control recognition",
      "importance": "medium",
      "coverageReason": "Assessment can ask learners to identify visible controls in a work area."
    }
  ]
}
```

### 3.6 T6 Application

Use T6 for case studies, applied examples, lessons learned, and situation analysis.

Required content fields:

* `quote`
* `context`
* `commentary`

Optional content fields:

* `citation`

Placeholder mapping:

| Template Placeholder | Runtime Source |
| --- | --- |
| `PH_TITLE` | `title` |
| `PH_QUOTE` | `content.quote` |
| `PH_CITATION` | `content.citation` |
| `PH_CONTEXT` | `content.context` |
| `PH_COMMENTARY` | `content.commentary` |

Validation:

* `quote` max 200 characters.
* `citation` max 50 characters.
* `context` max 300 characters.
* `commentary` max 300 characters.
* Combined `quote + context + commentary` should not exceed 800 characters.

Example:

```json
{
  "slideId": "slide-case-study-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "learning",
  "templateId": "T6",
  "title": "A Small Delay Became a Larger Issue",
  "learningPoint": "Small concerns become easier to manage when they are reported early.",
  "learningImportance": "high",
  "contentIntent": "Present a short applied example showing the effect of delayed reporting.",
  "content": {
    "quote": "The concern was visible early, but no one paused to confirm the control.",
    "citation": "Learning example",
    "context": "A team noticed a missing check before work began, but assumed another group had completed it.",
    "commentary": "The better action was to pause and confirm the control immediately. Early confirmation prevents confusion and rework."
  },
  "imageIntent": [],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Applied reporting judgment",
      "importance": "high",
      "coverageReason": "Learners should apply early reporting behavior to a realistic situation."
    }
  ]
}
```

---

## 4. Interaction Slide Contracts

Interaction slides use templates `IT1` through `IT4`. Interaction payloads define the correct answer model, but they do not define player state, learner submissions, scoring persistence, or analytics events.

### 4.1 IT1 Selection

Use IT1 for multiple choice, multi-select, and true/false checks.

Required content fields:

* `question`
* `selectionMode`
* `options`
* `feedback.success`
* `feedback.fail`

Allowed `selectionMode` values:

* `single`
* `multiple`

Option fields:

* `optionId`
* `optionText`
* `isCorrect`

Validation:

* `question` max 150 characters.
* `options` min 2, max 5.
* `optionText` max 100 characters.
* At least one option must have `isCorrect: true`.
* `selectionMode: "single"` requires exactly one correct option.
* Feedback strings max 250 characters.

Example:

```json
{
  "slideId": "slide-check-stop-work-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "interaction",
  "templateId": "IT1",
  "title": "Knowledge Check",
  "learningPoint": "Confirm the learner understands when to pause work.",
  "learningImportance": "critical",
  "contentIntent": "Ask a direct recall question about stop work authority.",
  "content": {
    "question": "When should a worker pause an activity?",
    "selectionMode": "single",
    "options": [
      {
        "optionId": "option-risk",
        "optionText": "When continuing could create serious risk.",
        "isCorrect": true
      },
      {
        "optionId": "option-end",
        "optionText": "Only after the task is complete.",
        "isCorrect": false
      },
      {
        "optionId": "option-never",
        "optionText": "Never, because only managers can stop work.",
        "isCorrect": false
      }
    ],
    "feedback": {
      "success": "Correct. Work may be paused when continuing could create serious risk.",
      "fail": "Review the rule: unsafe work should be paused before it continues."
    }
  },
  "imageIntent": [],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Stop work authority recall",
      "importance": "critical",
      "coverageReason": "This interaction confirms a critical safety rule before the module proceeds."
    }
  ]
}
```

### 4.2 IT2 Matching

Use IT2 for term-definition, category-example, or concept-association matching.

Required content fields:

* `question`
* `pairs`
* `feedback.success`
* `feedback.fail`

Pair fields:

* `pairId`
* `keyText`
* `valueText`

Validation:

* `question` max 150 characters.
* `pairs` min 2, max 4.
* `keyText` max 80 characters.
* `valueText` max 120 characters.
* Pair IDs must be unique within the slide.
* Feedback strings max 250 characters.

Example:

```json
{
  "slideId": "slide-match-controls-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "interaction",
  "templateId": "IT2",
  "title": "Match the Term",
  "learningPoint": "Learners should connect common reporting terms with their meanings.",
  "learningImportance": "medium",
  "contentIntent": "Check conceptual association between terms and definitions.",
  "content": {
    "question": "Match each term with the correct meaning.",
    "pairs": [
      {
        "pairId": "pair-near-miss",
        "keyText": "Near miss",
        "valueText": "An event that almost caused harm."
      },
      {
        "pairId": "pair-control",
        "keyText": "Control",
        "valueText": "A measure that reduces risk."
      },
      {
        "pairId": "pair-report",
        "keyText": "Report",
        "valueText": "A formal record or notification of a concern."
      }
    ],
    "feedback": {
      "success": "Correct. The terms are matched to their meanings.",
      "fail": "Review the definitions and try matching the terms again."
    }
  },
  "imageIntent": [],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Safety terminology matching",
      "importance": "medium",
      "coverageReason": "Assessment may reuse terminology definitions."
    }
  ]
}
```

### 4.3 IT3 Ordering

Use IT3 for sequence sorting, priority ordering, and procedure checks.

Required content fields:

* `question`
* `items`
* `feedback.success`
* `feedback.fail`

Item fields:

* `itemId`
* `itemText`
* `correctOrderIndex`

Validation:

* `question` max 150 characters.
* `items` min 3, max 6.
* `itemText` max 100 characters.
* `correctOrderIndex` must be a zero-based integer.
* `correctOrderIndex` values must form a complete sequence from `0` to `items.length - 1`.
* Feedback strings max 250 characters.

Example:

```json
{
  "slideId": "slide-order-reporting-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "interaction",
  "templateId": "IT3",
  "title": "Order the Steps",
  "learningPoint": "Learners should know the correct order for reporting a concern.",
  "learningImportance": "critical",
  "contentIntent": "Ask the learner to order the reporting workflow.",
  "content": {
    "question": "Place the reporting actions in the correct order.",
    "items": [
      {
        "itemId": "item-observe",
        "itemText": "Observe the concern.",
        "correctOrderIndex": 0
      },
      {
        "itemId": "item-pause",
        "itemText": "Pause if continuing may create risk.",
        "correctOrderIndex": 1
      },
      {
        "itemId": "item-notify",
        "itemText": "Notify the responsible person.",
        "correctOrderIndex": 2
      },
      {
        "itemId": "item-confirm",
        "itemText": "Confirm the control before continuing.",
        "correctOrderIndex": 3
      }
    ],
    "feedback": {
      "success": "Correct. The reporting sequence protects the learner and the team.",
      "fail": "The sequence should begin with observation, then pause, notify, and confirm."
    }
  },
  "imageIntent": [],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Reporting order",
      "importance": "critical",
      "coverageReason": "Module assessment should verify sequence accuracy."
    }
  ]
}
```

### 4.4 IT4 Scenario Decision

Use IT4 for situational judgment and branching decision checks.

Required content fields:

* `context`
* `choices`

Optional content fields:

* `prompt`

Choice fields:

* `choiceId`
* `choiceText`
* `outcomeText`
* `isOptimal`

Validation:

* `context` max 400 characters.
* `choices` min 2, max 3.
* `choiceText` max 120 characters.
* `outcomeText` max 250 characters.
* At least one choice must have `isOptimal: true`.
* Optional media must be represented through `imageIntent`.

Example:

```json
{
  "slideId": "slide-scenario-reporting-001",
  "moduleId": "module-safety-basics-001",
  "slideType": "interaction",
  "templateId": "IT4",
  "title": "Scenario Decision",
  "learningPoint": "Learners should choose the safest response when a concern is visible.",
  "learningImportance": "high",
  "contentIntent": "Present a realistic decision point requiring early reporting.",
  "content": {
    "context": "You notice a required check has not been confirmed, but the team is preparing to continue work.",
    "prompt": "What is the best next action?",
    "choices": [
      {
        "choiceId": "choice-pause",
        "choiceText": "Pause and confirm the check before work continues.",
        "outcomeText": "Correct. The risk is managed before activity resumes.",
        "isOptimal": true
      },
      {
        "choiceId": "choice-assume",
        "choiceText": "Assume someone else completed the check.",
        "outcomeText": "This leaves the risk unresolved and may allow unsafe work to continue.",
        "isOptimal": false
      },
      {
        "choiceId": "choice-wait",
        "choiceText": "Wait until the end of the task to mention it.",
        "outcomeText": "Delayed reporting can allow a preventable issue to grow.",
        "isOptimal": false
      }
    ]
  },
  "imageIntent": [],
  "iconIntent": [],
  "assessmentCoverage": [
    {
      "topic": "Scenario-based reporting judgment",
      "importance": "high",
      "coverageReason": "Assessment should test whether learners can apply reporting behavior in context."
    }
  ]
}
```

---

## 5. Image Intent Contract

`imageIntent` is a template-independent recommendation contract. It describes what visual asset should be searched for or generated later. It does not contain renderer instructions, theme instructions, or background decoration.

Runtime type:

```json
{
  "binding": "PH_MEDIA",
  "required": true,
  "keywords": ["workplace safety", "risk control", "pause work"],
  "description": "A clear workplace scene showing a person pausing a task after identifying a risk.",
  "style": "professional training illustration",
  "orientation": "landscape"
}
```

Fields:

| Field | Type | Required | Purpose |
| --- | --- | --- | --- |
| `binding` | string | Recommended | Placeholder or content item reference such as `PH_MEDIA`, `PH_LEFT_MEDIA`, `item-1`. Required when a template has more than one visual target. |
| `required` | boolean | Yes | Indicates whether a visual asset must be resolved before a slide is render-ready. |
| `keywords` | string[] | Yes | Search or generation keywords. |
| `description` | string | Yes | Natural language visual description. Also informs future alt text drafting. |
| `style` | string | Yes | Visual style direction independent from theme, such as `technical diagram`, `photo realistic`, or `professional training illustration`. |
| `orientation` | `"landscape" \| "portrait" \| "square" \| "wide" \| "any"` | Yes | Recommended asset orientation. |

Validation:

* `keywords` min 1, max 12.
* Each keyword max 50 characters.
* `description` max 280 characters.
* `style` max 80 characters.
* `orientation` must use the allowed enum.
* `required: true` does not mean an image is embedded in the runtime payload; it means the later media resolution step must satisfy it before rendering/export.

---

## 6. Icon Intent Contract

`iconIntent` is a template-independent recommendation contract. It describes icons that may be selected later for list items, labels, controls, or semantic markers.

Runtime type:

```json
{
  "binding": "item-unsafe-condition",
  "keywords": ["warning", "hazard", "alert"],
  "category": "safety",
  "style": "outline"
}
```

Fields:

| Field | Type | Required | Purpose |
| --- | --- | --- | --- |
| `binding` | string | Recommended | Placeholder or content item reference. Required when more than one icon appears on a slide. |
| `keywords` | string[] | Yes | Search terms for icon recommendation. |
| `category` | `"conceptual" \| "safety" \| "process" \| "compliance" \| "action" \| "navigation" \| "status" \| "industry" \| "object"` | Yes | Semantic category used to filter icon sets. |
| `style` | `"outline" \| "filled" \| "duotone" \| "line" \| "solid"` | Yes | Icon style preference. |

Validation:

* `keywords` min 1, max 8.
* Each keyword max 40 characters.
* `category` must use the allowed enum.
* `style` must use the allowed enum.

---

## 7. Assessment Coverage Contract

`assessmentCoverage` is generated by the slide generator and consumed later by the assessment generation pipeline. It is not an assessment question. It is a structured signal that identifies what the later assessment system should consider covering.

Runtime type:

```json
{
  "topic": "Stop work authority",
  "importance": "critical",
  "coverageReason": "Learners must know they can pause unsafe work before continuing."
}
```

Fields:

| Field | Type | Required | Purpose |
| --- | --- | --- | --- |
| `topic` | string | Yes | Assessment topic or concept extracted from the slide. |
| `importance` | `"critical" \| "high" \| "medium" \| "low"` | Yes | Importance weighting for later assessment coverage. |
| `coverageReason` | string | Yes | Reason the topic should or should not receive assessment attention. |

Validation:

* `topic` max 100 characters.
* `coverageReason` max 240 characters.
* `importance` must use the allowed enum.
* A critical or high-importance learning slide should normally include at least one assessment coverage entry.

---

## 8. Validation Rules

### 8.1 Required Base Fields

Every slide must include:

* `slideId`
* `moduleId`
* `slideType`
* `templateId`
* `title`
* `learningPoint`
* `learningImportance`
* `contentIntent`
* `content`
* `imageIntent`
* `iconIntent`
* `assessmentCoverage`

`imageIntent`, `iconIntent`, and `assessmentCoverage` must be arrays. Use an empty array when no entries exist.

### 8.2 Template Compatibility

| Template ID | Required `slideType` | Contract |
| --- | --- | --- |
| `T1` | `learning` | Single Focus |
| `T2` | `learning` | List |
| `T3` | `learning` | Comparison |
| `T4` | `learning` | Process |
| `T5` | `learning` | Visual Focus |
| `T6` | `learning` | Application |
| `IT1` | `interaction` | Selection |
| `IT2` | `interaction` | Matching |
| `IT3` | `interaction` | Ordering |
| `IT4` | `interaction` | Scenario Decision |

Invalid examples:

```json
{
  "slideType": "learning",
  "templateId": "IT1"
}
```

```json
{
  "slideType": "interaction",
  "templateId": "T4"
}
```

### 8.3 Template Item Limits

| Template | Runtime Path | Min | Max |
| --- | --- | ---: | ---: |
| `T2` | `content.items` | 2 | 5 |
| `T4` | `content.steps` | 3 | 6 |
| `T5` | `content.hotspots` | 0 | Implementation-defined, recommended max 8 |
| `IT1` | `content.options` | 2 | 5 |
| `IT2` | `content.pairs` | 2 | 4 |
| `IT3` | `content.items` | 3 | 6 |
| `IT4` | `content.choices` | 2 | 3 |

### 8.4 Template Character Limits

| Template | Runtime Path | Limit |
| --- | --- | ---: |
| All learning templates | `title` | 80 |
| `T1` | `content.body` | 350 |
| `T1` | `content.caption` | 100 |
| `T2` | `content.intro` | 200 |
| `T2` | `content.items[].itemTitle` | 50 |
| `T2` | `content.items[].itemBody` | 150 |
| `T3` | `content.left.header`, `content.right.header` | 40 |
| `T3` | `content.left.body`, `content.right.body` | 250 |
| `T4` | `content.steps[].stepLabel` | 10 |
| `T4` | `content.steps[].stepTitle` | 50 |
| `T4` | `content.steps[].stepBody` | 200 |
| `T5` | `content.sidebarTitle` | 50 |
| `T5` | `content.sidebarBody` | 400 |
| `T5` | `content.hotspots[].hotspotText` | 100 |
| `T6` | `content.quote` | 200 |
| `T6` | `content.citation` | 50 |
| `T6` | `content.context` | 300 |
| `T6` | `content.commentary` | 300 |
| `IT1` | `content.question` | 150 |
| `IT1` | `content.options[].optionText` | 100 |
| `IT1` | `content.feedback.success`, `content.feedback.fail` | 250 |
| `IT2` | `content.question` | 150 |
| `IT2` | `content.pairs[].keyText` | 80 |
| `IT2` | `content.pairs[].valueText` | 120 |
| `IT2` | `content.feedback.success`, `content.feedback.fail` | 250 |
| `IT3` | `content.question` | 150 |
| `IT3` | `content.items[].itemText` | 100 |
| `IT3` | `content.feedback.success`, `content.feedback.fail` | 250 |
| `IT4` | `content.context` | 400 |
| `IT4` | `content.choices[].choiceText` | 120 |
| `IT4` | `content.choices[].outcomeText` | 250 |

### 8.5 ID Rules

* IDs must be strings.
* IDs must be stable once published.
* IDs should be lowercase kebab-case or prefixed IDs such as `slide-...`, `module-...`, `item-...`.
* IDs must not contain spaces.
* Item IDs must be unique within the slide.

### 8.6 Text Rules

* Runtime text must be plain text.
* HTML tags are not allowed inside runtime text fields.
* Markdown is not allowed unless a future renderer explicitly adds markdown parsing.
* Strings must be trimmed.
* Empty strings are invalid for required text fields.
* Template validators must reject content that exceeds declared limits rather than relying on renderer clipping.

### 8.7 Media and Decorative Background Rules

* `imageIntent` describes learner-relevant content images only.
* Decorative backgrounds are not part of `imageIntent`.
* Background artifacts must be controlled by appearance/theme systems, not slide templates.
* A template may require media structurally, but the runtime contract still stores media requirements as `imageIntent`.

### 8.8 Assessment Coverage Rules

* Coverage entries must map to the slide's learning point or interaction objective.
* Do not include full assessment questions in `assessmentCoverage`.
* Do not include correct answers in `assessmentCoverage` unless they are already part of an interaction payload.
* Later assessment generation must consume `topic`, `importance`, and `coverageReason` as source signals, not as final questions.

---

## 9. Future Compatibility

This contract is designed to support later systems without requiring changes to template ownership.

### 9.1 Translation

Runtime content uses stable object keys and item IDs so translated text can be stored beside or derived from the original contract.

Future translation systems may add:

```json
{
  "translations": {
    "ar": {
      "title": "Translated title",
      "content": {}
    }
  }
}
```

Translation must not change:

* `slideId`
* `moduleId`
* `templateId`
* Content item IDs
* Correct answer IDs

### 9.2 Analytics

Runtime IDs must support analytics events such as slide viewed, item selected, interaction submitted, and slide completed.

Analytics must reference:

* `courseId`
* `moduleId`
* `slideId`
* `templateId`
* Content item IDs where applicable

Analytics must not require template internals or visual theme state.

### 9.3 Export

Export systems should be able to consume the same runtime contract and resolve:

* Slide order from modules.
* Template structure from `templateId`.
* Text and item data from `content`.
* Media requirements from `imageIntent`.
* Icon requirements from `iconIntent`.

Export must not rely on player state, browser events, or local UI state.

### 9.4 Player

The player should consume validated runtime slides. Player behavior such as progression, resume state, submission attempts, scoring, and completion is outside this contract.

The player may rely on:

* `slideType`
* `templateId`
* `content`
* Stable item IDs

The player must not mutate the runtime contract while recording learner state.

### 9.5 AI Generation

Future AI generation must output slides that conform to this contract.

AI generation may create:

* `title`
* `learningPoint`
* `learningImportance`
* `contentIntent`
* `content`
* `imageIntent`
* `iconIntent`
* `assessmentCoverage`

AI generation must not create:

* Template geometry.
* Visual theme definitions.
* Player state.
* Learner progress.
* Assessment final question banks unless handled by a separate assessment generation pipeline.

---

## 10. TypeScript Interface Starting Point

The following interface outline is non-executable guidance for implementation.

```ts
type SlideType = "learning" | "interaction";
type LearningTemplateId = "T1" | "T2" | "T3" | "T4" | "T5" | "T6";
type InteractionTemplateId = "IT1" | "IT2" | "IT3" | "IT4";
type TemplateId = LearningTemplateId | InteractionTemplateId;
type Importance = "critical" | "high" | "medium" | "low";

interface ImageIntent {
  binding?: string;
  required: boolean;
  keywords: string[];
  description: string;
  style: string;
  orientation: "landscape" | "portrait" | "square" | "wide" | "any";
}

interface IconIntent {
  binding?: string;
  keywords: string[];
  category:
    | "conceptual"
    | "safety"
    | "process"
    | "compliance"
    | "action"
    | "navigation"
    | "status"
    | "industry"
    | "object";
  style: "outline" | "filled" | "duotone" | "line" | "solid";
}

interface AssessmentCoverage {
  topic: string;
  importance: Importance;
  coverageReason: string;
}

interface BaseSlide<TTemplateId extends TemplateId, TContent> {
  slideId: string;
  moduleId: string;
  slideType: SlideType;
  templateId: TTemplateId;
  title: string;
  learningPoint: string;
  learningImportance: Importance;
  contentIntent: string;
  content: TContent;
  imageIntent: ImageIntent[];
  iconIntent: IconIntent[];
  assessmentCoverage: AssessmentCoverage[];
}
```

Implementation must add discriminated unions so `slideType` and `templateId` cannot be mismatched.
