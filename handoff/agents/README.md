# EuclidPro.ai — Agent Coordination Framework

Version: 1.0  
Status: Active  
Maintained by: Claude Code (Coordinator)

This document is the permanent coordination guide for multi-agent implementation work on EuclidPro.ai. Every implementation handoff produced for this project must conform to the standards defined here.

---

## 1. Agent Roster

### Claude Code — Coordinator

**Model:** Claude Sonnet (latest)  
**Role:** Analysis, planning, architecture review, work decomposition, and handoff generation. Does not implement code directly.

Responsibilities:
- Inspect the codebase before writing any handoff.
- Produce complete, unambiguous implementation packages.
- Resolve inter-agent conflicts and scope overlaps before they are written.
- Update this README when agents, roles, or workflow stages change.
- Review completed work and approve or return for revision.

### GPT-5.5 / Codex — Implementation Architect

**Role:** Backend implementation, AI orchestration, JSON contracts, service layer, runtime logic, complex debugging, refactoring.

Owns:
- `src/services/` — all domain services.
- `src/repositories/` — all repository files.
- `src/workers/` — background job handlers.
- `src/providers/` — external service wrappers (FabricationProvider, ImageSourceProvider, etc.).
- `src/db/` — Drizzle schema additions and migrations.
- `app/api/` — Next.js route handlers for new API endpoints.
- `src/template-system/types/runtime.ts` — Slide runtime TypeScript contracts.
- `src/template-system/runtime/` — Runtime adapters and fixtures.

Does not own:
- React component files under `src/components/`.
- Page layouts or UI routing.

### Gemini Flash / Cline — Frontend Implementer

**Role:** React component implementation, UI wiring, Studio UX, forms, viewers, progress states.

Owns:
- `src/components/` — all React component files.
- `app/` — Next.js page and layout files (client-facing views).
- `src/template-system/renderers/` — renderer components (if visual changes are needed).

Does not own:
- Service layer logic.
- Database schemas or migrations.
- Backend API route handlers.
- AI provider wiring.

---

## 2. Locked Architecture (Do Not Modify)

The following are finalized and must be treated as read-only by all implementation agents. No redesign, no alternative proposals, no incremental adjustments without Coordinator sign-off.

| Asset | Location |
|---|---|
| User Input V2 | `handoff/05-product-definition/` |
| Module Orchestration V1 | `handoff/08-application-architecture/Content_Fabrication_Pipeline.md` §3–§6 |
| Slide Orchestration V1 | `Architecture/Slides.md` |
| Interaction Orchestration V1 | `Architecture/Interactions/` |
| Assessment Orchestration V1 | `handoff/08-application-architecture/Content_Fabrication_Pipeline.md` §11 |
| Learning Templates T1–T6 | `src/template-system/renderers/learning/` |
| Interaction Templates IT1–IT4 | `src/template-system/renderers/interaction/` |
| Template Registry | `src/template-system/registry/` |
| Theme System | `src/template-system/themes/` |
| Background Artifact System | `src/template-system/themes/artifact-registry.tsx` |
| Slide Runtime Contract | `Architecture/SlideRuntimeContract.md` |
| Service Architecture | `handoff/08-application-architecture/Service_Architecture.md` |
| Data Model | `handoff/07-data-modeling/database_schema.json` |
| Coding Standards | `handoff/11-ai-agent-handoff/coding_standards.md` |

---

## 3. Assignment Rules

**Rule 1 — Boundary enforcement.**  
An agent must not write code outside its ownership boundary. If an implementation requires both a backend service and a frontend component, the Coordinator writes separate handoff packages: one for Codex, one for Gemini.

**Rule 2 — Contract-first.**  
The Codex agent defines all API contracts and JSON shapes before Gemini builds the UI that consumes them. Gemini stubs calls against the documented contract; Codex implements the real endpoints. The contract is part of the Codex handoff. Gemini receives it as an appendix in the Gemini handoff.

**Rule 3 — No shared state.**  
Codex and Gemini work in parallel. They must not share mutable files. The `src/template-system/types/index.ts` file is read-only for both until a dedicated Coordinator review authorizes an edit.

**Rule 4 — No architecture decisions.**  
Agents implement. They do not propose alternative architectures, suggest new services, or introduce abstractions not specified in the handoff. If a specification is ambiguous, the agent must stop and return a question list to the Coordinator rather than guess.

**Rule 5 — Locked files require explicit unlock.**  
Any file in the Locked Architecture list requires explicit Coordinator approval and a written rationale before it can be touched. An agent that touches a locked file without authorization has violated scope.

**Rule 6 — Existing code is an authority.**  
Before writing new code, agents must read the existing implementation in the relevant area. Handoffs include file paths for a reason — they are starting points, not suggestions.

---

## 4. Handoff Standards

Every handoff document must contain the following sections, in order:

1. **Header block** — Stage name, target agent, model, status, version, date.
2. **Purpose** — One paragraph. What this stage accomplishes and why it matters in the product.
3. **Scope** — Explicit list of what is in scope and what is out of scope. Out-of-scope items must name where they are handled.
4. **Inputs** — Every input to this stage: data sources, upstream services, user-provided values, environment variables.
5. **Outputs** — Every output: database writes, API responses, events published, files created.
6. **JSON contracts** — Full example payloads for every input and output shape. Must be valid JSON.
7. **Architecture references** — File paths and section numbers the agent must read before starting.
8. **Files to create or modify** — Explicit path list. Separate created from modified.
9. **Constraints** — Hard rules the implementation must not violate. Include business rules (BR-*) where applicable.
10. **Success criteria** — Testable, observable conditions that define done.

A handoff that is missing any of these sections is incomplete and must not be executed.

---

## 5. File Naming Convention

### Handoff documents

```
handoff/agents/{agent}/Stage-{NN}-{Short-Name}.md
```

Examples:
- `handoff/agents/codex/Stage-01-Module-Orchestrator.md`
- `handoff/agents/codex/Stage-02-Slide-Generator.md`
- `handoff/agents/gemini/Stage-01-Generation-UI.md`
- `handoff/agents/gemini/Stage-02-Curriculum-Review-UI.md`

Stage numbers are shared across agents — `Stage-01` for Codex and `Stage-01` for Gemini describe the same product stage, implemented by different agents in parallel.

### Source files (per coding standards)

- TypeScript/TSX files: `kebab-case.ts` / `kebab-case.tsx`
- Services: `src/services/{domain-service}.ts`
- Repositories: `src/repositories/{entity-group}-repository.ts`
- API routes: `app/api/v1/{resource}/route.ts`
- React components: `src/components/{workspace}/{ComponentName}.tsx`

---

## 6. Workflow Sequence

The pipeline is divided into numbered stages. Stages with a `P` designation run in parallel across Codex and Gemini. Stages with `S` run sequentially.

```
[S] Coordinator: Inspect codebase + locked architecture
[S] Coordinator: Write Stage handoff for Codex (backend contract)
[S] Coordinator: Write Stage handoff for Gemini (UI, including API contract appendix from Codex handoff)
[P] Codex: Implement backend (service, repository, API routes, schema)
[P] Gemini: Implement UI (components, pages, stubs against documented API contract)
[S] Coordinator: Review both implementations, resolve integration gaps
[S] Coordinator: Write next Stage handoffs
```

Gemini must not wait for Codex to finish. Gemini stubs HTTP calls and mocks API responses using the contract shapes defined in the Codex handoff. Integration wiring happens in the Coordinator review step.

---

## 7. Stage Registry

| Stage | Codex Handoff | Gemini Handoff | Status |
|---|---|---|---|
| Stage 01 | Module Orchestrator (Intake → Curriculum Generation → G1 Gate) | Generation UI (Course Page, User Input V2, Progress, Module Preview) | Complete |
| Stage 02 | Slide Orchestrator (Module Blueprint → Slide Blueprint → G2 Gate) | Slide Review UI (Slides Generating Step, Slide Blueprint Review, Per-slide Editing, G2 Approval) | Ready for implementation |
| Stage 03 | Asset Sourcing + Slide Compiler (G2 Approval → DRAFT_READY) | Content Review UI (G2 Approval Screen, Asset Preview) | Pending Stage 02 |
| Stage 04 | Runtime Type Contracts (src/template-system/types/runtime.ts) | Studio Viewer Migration (RuntimeSlide → Template Renderers) | Pending Stage 03 |

---

## 8. Coordinator Review Checklist

Before marking a stage complete, the Coordinator verifies:

- [ ] All success criteria in the Codex handoff are observable.
- [ ] All success criteria in the Gemini handoff are observable.
- [ ] No locked architecture file was modified without prior approval.
- [ ] API contract from Codex handoff matches the stub used in Gemini implementation.
- [ ] No `any` types, `@ts-ignore`, or unapproved type assertions introduced.
- [ ] Tenant scope (`tenantId`) is passed to every service and repository call.
- [ ] Credit reserve/commit/release flow is implemented correctly for every AI-consuming stage.
- [ ] Every new route is protected by the existing access control middleware.
- [ ] Drizzle migration is present for every schema change.
