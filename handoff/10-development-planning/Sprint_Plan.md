# Sprint Plan — Euclid Pro

> **Phase:** 10 — Development Planning
> **Cadence:** 2-week sprints.
> **Team assumption:** Small team augmented by AI coding agents (Codex, Gemini, Claude Code, Cursor). Sprint capacity accounts for human review, QA, and integration.
> **MVP exit:** end of Wave 2 (Sprint 14).

---

## Wave 0 — Foundations (Sprints 1–4, 8 weeks)

| Sprint | Focus | Epics | Exit criteria |
| --- | --- | --- | --- |
| S1 | Repo reset, package rename, dep pruning, CI green, single Drizzle path | E-001 | Clean build, no `ignoreBuildErrors`, product-named package |
| S2 | Auth unification, single session module, strict secrets, uniform route guards | E-002 | All routes protected; login/logout reliable; secrets fail startup if missing |
| S3 | Service layer scaffold, repository pattern, tenant context middleware | E-003 | At least 3 services (Identity, MasterData, Audit) behind repositories; no UI→ORM imports |
| S4 | Tenant entity, RLS setup, tenant-scoped identity, credit system tables + service | E-004, E-005 | Tenant CRUD works; credit balance/top-up/estimate works; cross-tenant access audited |

**Wave 0 gate review:** foundations demo; tenant isolation verified; credit estimate→reserve→commit flow tested.

## Wave 1 — Core Domain (Sprints 5–9, 10 weeks)

| Sprint | Focus | Epics | Exit criteria |
| --- | --- | --- | --- |
| S5 | Shared content schema; module + version entities; draft CRUD | E-010, E-011 (start) | Schema defined; create/edit draft version works; pass_marks ≤ total_marks enforced |
| S6 | Module editor (slides, elements, reorder), mobile simulator preview | E-011 (cont.) | Editor functional for all 7 element types; preview renders correctly |
| S7 | Translation overlay + narration generation (credit-gated); publish flow | E-011 (finish) | Publish with password verification; immutable published versions; translation/narration on selected languages |
| S8 | Player: gated delivery, audio, interactions, mobile-first, zero-overflow | E-012 | Player works on 375px phone; all gate conditions enforced; RTL tested with Arabic |
| S9 | Users, master data (unified Team), CSV import, assignment, notifications | E-013 | Filtered bulk assignment; duplicate-safe; CSV import wizard; notifications on assign |

**Wave 1 gate review:** end-to-end flow demo — author→publish→assign→complete training→take test→pass/fail. On a phone. In Arabic.

## Wave 2 — Compliance (Sprints 10–14, 10 weeks)

| Sprint | Focus | Epics | Exit criteria |
| --- | --- | --- | --- |
| S10 | Compliance engine: framework, versions, competencies, rules, mappings | E-020 (start) | PA provisions a framework; TA edits → new version; versions are immutable |
| S11 | Compliance evaluation engine; ComplianceState materialization | E-020 (finish) | evaluateUser/evaluateTenant produces correct compliant/lapsing/lapsed/unknown states |
| S12 | Certificate lifecycle: issuance, expiry, reminders, recurring | E-021 | Certificate auto-issued on pass; expiry sweep marks expired; pre-expiry reminders sent; recurring training scheduled |
| S13 | Competency matrix (responsive); drill-down popover; re-assign CTA | E-022 | Matrix renders on desktop + tablet (scroll-in-container); click cell → details; responsive on tablet |
| S14 | Internal closed loop; auto re-assignment; integration testing | E-023 | Lapse/failure/new-mapping → auto assignment → notification → matrix gap → completion clears gap |

**MVP gate review:** full compliance lifecycle demo. PA onboards tenant → provisions framework → admin assigns → learner passes → cert issued → cert expires → auto re-assign → learner re-passes → compliant. On tablet + phone.

## Wave 3 — Insight (Sprints 15–17, 6 weeks)

| Sprint | Focus | Epics |
| --- | --- | --- |
| S15 | Player events; slide-level analytics; drill-down contracts complete; no mock data | E-030 |
| S16 | Server-side PDF/CSV; export jobs with status polling; correct ordering | E-031 |
| S17 | Tenant-scoped audit + notifications; outbox hardening; observability | E-032 |

## Wave 4 — Reach (Sprints 18–24, 14 weeks)

| Sprint | Focus | Epics |
| --- | --- | --- |
| S18–S19 | AI fabrication pipeline: intake, curriculum architect, content strategist | E-040 (Stages 1–3) |
| S20 | Fabrication: asset sourcing, compiler, draft creation, G1/G2 UI | E-040 (Stages 4–7) |
| S21 | Translation + narration as credit-gated post-authoring step | E-041 |
| S22 | Learning paths; SSO | E-042, E-043 |
| S23 | Offline mobile download; multi-channel notifications | E-044, E-046 |
| S24 | Public API; BI integration | E-045 |

## Wave 5 — Engagement (Sprints 25+)

| Sprint | Focus | Epics |
| --- | --- | --- |
| S25+ | Gamification; starter content library; in-person verification | E-050..052 |

---

## Sprint Ceremonies

| Ceremony | When | Duration | Purpose |
| --- | --- | --- | --- |
| Sprint Planning | Day 1 | 2h | Pull stories from the epic's backlog; confirm ACs; assign |
| Daily Standup | Daily | 15min | Blockers, progress |
| Sprint Review | Day 10 | 1h | Demo working software; stakeholder feedback |
| Sprint Retro | Day 10 | 45min | Process improvement |
| Wave Gate Review | End of each wave | 2h | End-to-end demo; go/no-go for next wave |
