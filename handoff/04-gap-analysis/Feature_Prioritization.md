# Feature Prioritization — Euclid Pro

> **Phase:** 4 — Gap Analysis (prioritization)
> **Companion:** `Gap_Analysis.md`
> **Method:** Each item scored on **Value** (business/compliance/differentiation) and **Complexity** (from the Complexity Matrix), then placed in a MoSCoW tier and a dependency-aware build order. Build order is the primary output; it seeds Phase 10 (`../10-development-planning/Development_Roadmap.md`) and Phase 12 (`../12-machine-readable/feature_backlog.json`).

---

## 1. Scoring (Value × Complexity)

| Feature | Value | Complexity | Note |
| --- | --- | --- | --- |
| Multi-tenancy foundation | Critical | Very High | Prerequisite for everything tenant-scoped. |
| Service layer + data boundary | Critical | High | Prerequisite for clean tenant queries & testability. |
| Auth unification + secret validation + uniform protection | Critical | Low-Med | Security baseline; cheap. |
| Tenant-configurable compliance/competency engine | Critical | Very High | Flagship differentiator; gates cert/matrix features. |
| Shared typed content schema | High | Low-Med | Unblocks editor/player parity & versioning. |
| Versioned/separated module storage | High | High | Enables safe publish + content versioning. |
| Certificate lifecycle + expiry + recurring + reminders | High | High | Depends on compliance engine. |
| Competency/training matrix | High | Med-High | Depends on compliance engine + completions. |
| Data-quality fixes (`completion_date`, team/dept unify, `'TE'`, CSV sort, mock data) | High | Low | Do during rebuild; avoid re-importing defects. |
| Slide-level analytics + drill-down completeness | Med-High | Med | Improves reporting trust. |
| Server-side report/PDF | Med-High | Med | Reliability for enterprise reporting. |
| AI prompt-to-course + doc conversion | Med-High | Med-High | Authoring velocity; builds on existing AI. |
| Content versioning | Med-High | Med | Pairs with versioned storage. |
| Native mobile / offline | Med-High | High | Frontline fit; large effort. |
| Learning paths | Med | Med | Curriculum sequencing. |
| SSO / identity portal | Med | Med | Enterprise onboarding. |
| Public API / BI integration | Med | Med | Ecosystem/extensibility. |
| Multi-channel notifications | Med | Med | Pending OR-5 confirmation. |
| Gamification / social learning | Low-Med | Med | Engagement; defer. |
| Starter content library | Low-Med | Med | Curated/domain; defer or partner. |
| In-person competency verification | Low-Med | Med | Evaluate need. |
| Repo hygiene / dep pruning / rename | Med (hygiene) | Low | Continuous. |

---

## 2. MoSCoW Tiers

**MUST (MVP-blocking / foundational):**
Multi-tenancy · Service layer + data boundary · Auth unification + secret validation + uniform route protection · Shared typed content schema · Tenant-configurable compliance/competency engine · Core authoring (existing element types) · Core delivery (gated player, 17-lang/RTL) · Assignment · Certificate lifecycle (issue/store/expiry) · Data-quality fixes · No mock data.

**SHOULD (high value, fast-follow):**
Competency/training matrix · Recurring training + reminders · Content versioning + versioned storage · Slide-level analytics + drill-down completeness · Server-side reporting · Learning paths · SSO.

**COULD (valuable, later):**
AI prompt-to-course + doc conversion · Native mobile/offline · Public API / BI integration · Multi-channel notifications · Gamification · Starter content library · In-person verification.

**WON'T (this rebuild):**
Inspections · Assets · IoT/sensors · Marketplace.

---

## 3. Dependency-Aware Build Order

> Each wave assumes the previous wave's foundations. This is the spine for the Phase 10 roadmap; it is **not** yet a sprint plan.

**Wave 0 — Foundations (no feature work ships without these)**
1. Repo reset & hygiene: product-named package, quarantine `reference_only/`, remove `API_KEYS.txt`, single ORM client path, remove `ignoreBuildErrors`.
2. Auth/session unification, strict secret validation, uniform route protection.
3. Service layer + repository boundary; one generated client.
4. **Multi-tenancy model** (tenant entity, isolation strategy, tenant-scoped identity, storage key namespacing).

**Wave 1 — Core domain on tenancy**
5. Shared typed content schema (editor↔player).
6. Module authoring + versioned/separated storage; publish→immutable version.
7. Core delivery/player (gated, 17-lang/RTL, audio, interactions) with data-quality fixes baked in.
8. Users/master-data/assignment, tenant-scoped; resolve team/department + `completion_date`.

**Wave 2 — Compliance differentiator**
9. **Tenant-configurable competency & compliance engine** (define competencies, levels, cert rules, mappings, versioning; tenant-admin config UI).
10. Certificate lifecycle: issuance, storage, expiry evaluation, pre-expiry reminders, recurring training cadence.
11. Competency/training matrix view.

**Wave 3 — Insight & reliability**
12. Slide-level analytics + complete drill-down contracts; remove all mock data.
13. Server-side reporting/PDF + exports (with correct ordering).
14. Audit (tenant-scoped) + notification consistency.

**Wave 4 — Reach & velocity**
15. Learning paths; SSO.
16. AI prompt-to-course + document conversion.
17. Offline mobile (download module to device for offline reference) — secondary; integrate into the mobile app after mobile-first delivery is stable.
18. Public API / BI integration; multi-channel notifications (pending OR-5).

**Wave 5 — Engagement (optional)**
19. Gamification; social learning; starter content library; in-person verification.

---

## 4. Critical-Path Callouts

- **Tenancy and the compliance engine are on the critical path for the data model (Phase 7).** Do not finalize the ERD until both are designed; their shape determines tenant scoping and the configuration schema across nearly every entity.
- **DEBT items are intentionally early and cheap.** They are low-complexity but high-leverage; deferring them re-creates the exact defects this rebuild exists to remove.
- **Differentiators (scenario elements, 17-lang/RTL, internal failure loop) carry forward in Wave 1** — they are not new builds, so protecting them is mostly a matter of not regressing during the rebuild.

---

## 5. Open Items Still Affecting Priority

- **OR-4 (mobile & offline) — RESOLVED 2026-06-05:** mobile delivery is **important** and stays prioritized (Wave 1 delivery is mobile-first). **Offline is secondary** — a later mobile-app capability (download a module to the device for offline reference when no internet); it moves to Wave 4+ as a COULD, not a blocker.
- **OR-5 (notification channels)** — multi-channel parked pending confirmation.
- **OR-8 (NFRs: scale, SLA, residency, accessibility, retention)** — needed to finalize NFRs and tenancy/storage decisions in Wave 0.
- **OR-9 (role taxonomy)** — needed before Wave 0 identity work hardens; tenant-configurable roles likely follow from the multi-tenant + configurable-framework direction.
