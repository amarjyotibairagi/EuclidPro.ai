# Epic List — Euclid Pro

> **Phase:** 10 — Development Planning
> **Source:** `../04-gap-analysis/Feature_Prioritization.md` (5-wave build order), all confirmed requirements.
> **Companions:** `User_Stories.md`, `Acceptance_Criteria.md`, `Sprint_Plan.md`, `Development_Roadmap.md`.
> **Convention:** Epic IDs are stable and referenced by user stories and the machine-readable `../12-machine-readable/feature_backlog.json`.

---

## Wave 0 — Foundations

| Epic | Title | Description | Dependencies | Key reqs |
| --- | --- | --- | --- | --- |
| E-001 | Repo Reset & Hygiene | Product-named package, quarantine legacy, single ORM path, remove `ignoreBuildErrors`, dep pruning. | None | NFR-MAINT-1, NFR-ARCH-3 |
| E-002 | Auth & Session Unification | Single session module, strict secret validation at startup, uniform route protection across all surfaces. | E-001 | FR-AUTH-1..6, NFR-SEC-1..3, BR-ACC-1..4 |
| E-003 | Service Layer & Repository Boundary | Introduce service→repository→ORM pattern; no UI imports ORM; tenant context middleware. | E-001 | NFR-ARCH-1..2 |
| E-004 | Multi-Tenancy Foundation | Tenant entity, isolation strategy (shared schema + tenant key), tenant-scoped identity, storage key namespacing, RLS option. | E-003 | NFR-SCALE-1..2, BR-CMP-7 |
| E-005 | Credit System | Credit balances, pricing table, transaction ledger, estimate/reserve/commit pattern, Platform Admin top-up. | E-004 | BR-CR-1..7 |

## Wave 1 — Core Domain on Tenancy

| Epic | Title | Description | Dependencies | Key reqs |
| --- | --- | --- | --- | --- |
| E-010 | Shared Content Schema | Single typed schema for editor↔player; training + assessment sections; 7 element types; source-language-first with translation overlays. | E-004 | FR-DEL-10, BR-LOC-1..2 |
| E-011 | Module Authoring & Versioned Storage | Create/edit module versions (DRAFT→PUBLISHED→ARCHIVED); immutable published versions; deterministic R2 keys; pass_marks ≤ total_marks enforced. | E-010, E-003 | FR-AUTH-MOD-1..11, BR-MOD-1..8 |
| E-012 | Core Delivery / Player | Gated player; 17-lang/RTL; audio narration; quiz/interaction handling; advance gates; mobile-first; no overflow. | E-010, E-011 | FR-DEL-1..9, BR-LC-1..7, BR-LOC-1..2 |
| E-013 | Users, Master Data & Assignment | Tenant-scoped users/roles; unified Team (no dept conflation); designations; locations; CSV import; assignment (filtered, bulk, duplicate-safe); data-quality fixes. | E-004, E-002 | FR-USR-1..6, FR-MD-1..3, FR-ASG-1..6, BR-ASG-1..4 |

## Wave 2 — Compliance Differentiator

| Epic | Title | Description | Dependencies | Key reqs |
| --- | --- | --- | --- | --- |
| E-020 | Competency & Compliance Engine | Vendor-provisioned config (PA onboarding); versioned framework; competencies/levels/rules/mappings; evaluation engine; compliance state materialization. | E-004, E-013 | FR-CMP-1..5, BR-CMP-1..7 |
| E-021 | Certificate Lifecycle | Issuance on tenant-defined conditions; expiry tracking; pre-expiry reminders; recurring training cadence; certificate status. | E-020 | FR-CMP-1..2, BR-CMP-2..5 |
| E-022 | Competency / Training Matrix | Bird's-eye grid view of workforce×competencies; compliant/lapsing/lapsed/unknown; filterable; responsive (tablet scroll, mobile cards). | E-020, E-021 | FR-RPT-7, FR-CMP-3 |
| E-023 | Internal Closed Loop | Lapse/failure/new-mapping signals → auto re-assignment → notification → matrix gap cleared on completion. | E-020, E-021, E-013 | BR-LC-5..6, process P7 |

## Wave 3 — Insight & Reliability

| Epic | Title | Description | Dependencies | Key reqs |
| --- | --- | --- | --- | --- |
| E-030 | Slide-Level Analytics | Player events; per-slide/element drill-down; every chart segment wired to a real query; no mock data. | E-012 | FR-RPT-3..4, BR-RPT-1..2 |
| E-031 | Server-Side Reporting & Export | Worker-based PDF generation; correct CSV ordering; export jobs with status polling. | E-030, E-003 | FR-RPT-5, BR-RPT-3 |
| E-032 | Audit & Notifications (Tenant-Scoped) | Tenant-scoped append-only audit; notification consistency; outbox-based event dispatch. | E-004 | FR-AUD-1..2, FR-NOT-1..2, BR-NA-1..3 |

## Wave 4 — Reach & Velocity

| Epic | Title | Description | Dependencies | Key reqs |
| --- | --- | --- | --- | --- |
| E-040 | AI Content Fabrication Pipeline | 7-stage pipeline; template/animation catalogs; curriculum architect + content strategist (AI); asset sourcing; compiler; human gates (G1/G2); credit-gated. | E-011, E-005, E-020 | ../08-application-architecture/Content_Fabrication_Pipeline.md |
| E-041 | Translation & Narration (Credit-Gated) | Per-language AI translation + TTS narration; credit checks; optional post-authoring step; trainer selects languages. | E-011, E-005 | BR-LOC-3..4, FR-AUTH-MOD-5..6, FR-I18N-1..2 |
| E-042 | Learning Paths | Sequenced curricula over modules; progress tracking across the path. | E-013, E-012 | new |
| E-043 | SSO & Identity Portal | SAML 2.0 / OIDC per tenant; JIT provisioning; attribute mapping. | E-004, E-002 | new (M13) |
| E-044 | Offline Mobile Download | Download module to device for offline reference; sync on reconnect. | E-012 | OR-4 |
| E-045 | Public API & BI Integration | Scoped API keys; webhook subscriptions; BI export. | E-003, E-004 | new (M13) |
| E-046 | Multi-Channel Notifications | Email/SMS/push adapters; per-tenant channel config; per-user opt-out. | E-032 | OR-5 |

## Wave 5 — Engagement (Optional)

| Epic | Title | Description | Dependencies | Key reqs |
| --- | --- | --- | --- | --- |
| E-050 | Gamification | Badges, achievements, leaderboards. | E-012 | new |
| E-051 | Starter Content Library | Curated/domain training templates importable per tenant. | E-011 | new |
| E-052 | In-Person Competency Verification | Assessor verifies on-the-job; QR attendance for group training. | E-020 | new |

---

**Total: 24 epics across 5 waves.** MVP = Waves 0–2 (13 epics). Each epic traces to requirements, business rules, and process flows defined in Phases 2–8.
