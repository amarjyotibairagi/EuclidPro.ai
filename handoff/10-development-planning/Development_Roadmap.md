# Development Roadmap — Euclid Pro

> **Phase:** 10 — Development Planning
> **Companions:** `Epic_List.md`, `User_Stories.md`, `Sprint_Plan.md`.
> **Cadence:** 2-week sprints. **MVP = Waves 0–2 (Sprints 1–14, ~28 weeks).**

---

## 1. Timeline Overview

```
Month  1   2   3   4   5   6   7   8   9   10  11  12
       ├───┤   ├───┤   ├───┤   ├───┤   ├───┤   ├───┤
Wave 0 ████████                                          Foundations
Wave 1          ██████████████                            Core Domain
Wave 2                        ██████████████              Compliance (MVP EXIT)
Wave 3                                      ████████      Insight
Wave 4                                            ████████████████  Reach
Wave 5                                                        ████  Engagement

       S1─S4   S5─────S9   S10────S14   S15─S17  S18──────S24  S25+
```

## 2. Milestones

| ID | Milestone | Sprint | Gate | What it proves |
| --- | --- | --- | --- | --- |
| M-0 | **Foundations Complete** | S4 | Wave 0 gate | Multi-tenant, auth unified, service layer, credit system operational |
| M-1 | **First Module Published** | S7 | — | Author→editor→publish→immutable version, with translation+narration |
| M-2 | **First Learner Completes Training** | S8 | — | Player works on phone, Arabic RTL, gated, audio, scored |
| M-3 | **Core Domain Complete** | S9 | Wave 1 gate | Full author→assign→complete→pass/fail loop on mobile |
| M-4 | **Compliance Framework Provisioned** | S10 | — | PA onboards tenant with competencies/rules/mappings |
| M-5 | **First Certificate Auto-Issued** | S12 | — | Test pass → cert issued → valid_until set → reminders scheduled |
| M-6 | **MVP Exit** | S14 | Wave 2 gate | Full compliance lifecycle; auto re-assignment on lapse; matrix view |
| M-7 | **Analytics & Reporting Hardened** | S17 | Wave 3 gate | Slide-level drill-down; server-side PDF; no mock data; audit complete |
| M-8 | **AI Fabrication Live** | S20 | — | 7-stage pipeline producing publishable modules with credit tracking |
| M-9 | **Platform Feature-Complete** | S24 | Wave 4 gate | SSO, API, offline, learning paths, multi-channel notifications |

## 3. Critical Path

```
E-001 Repo Reset
  └→ E-002 Auth
  └→ E-003 Service Layer
       └→ E-004 Multi-Tenancy ─────────────────────────────────────────┐
            ├→ E-005 Credits                                           │
            ├→ E-010 Content Schema → E-011 Authoring → E-012 Player   │
            ├→ E-013 Users/Assignment ─────────────────────────────┐   │
            │                                                      │   │
            └→ E-020 Compliance Engine ← ── ── ── ── ── ── ── ── ┘   │
                 ├→ E-021 Certificate Lifecycle                        │
                 ├→ E-022 Matrix                                       │
                 └→ E-023 Closed Loop ─── MVP EXIT ─── ── ── ── ── ──┘
                      │
                      └→ E-030 Analytics → E-031 Reporting → E-032 Audit
                                                                │
                      E-040 Fabrication ← E-011 + E-005 + E-020 ┘
                      E-041 Translation/Narration ← E-011 + E-005
                      E-042..046 (parallel where deps allow)
```

**The longest chain:** E-001 → E-003 → E-004 → E-013 → E-020 → E-023 (MVP exit). Everything else runs in parallel within each wave.

## 4. Risk-Adjusted Schedule

| Risk | Impact | Mitigation | Schedule buffer |
| --- | --- | --- | --- |
| Multi-tenancy takes longer than estimated | Blocks everything | Start earliest (S3–S4); spike first | +1 sprint (S4→S5) |
| Compliance engine is more complex than estimated | Delays MVP | Simplify V1 (flat competencies, single rule type); extend in Wave 3 | +2 sprints (S14→S16) |
| AI fabrication model quality is inconsistent | Delays Wave 4 | Human-in-the-loop gates absorb quality variance; QC review (Stage 5B) catches issues | No schedule impact (gates are designed for this) |
| RTL player bugs on real Arabic content | Delays Wave 1 | Test with real Arabic content from Sprint 8, not Sprint 14 | Included in S8 |
| Credit system edge cases (race conditions) | Operational risk | Reserve→commit is atomic; released on failure; ledger is append-only | Included in S4 |

## 5. Parallel Workstreams

Some work can proceed in parallel by different team members or AI agents:

| Workstream | Runs alongside | Dependency |
| --- | --- | --- |
| Design system + component library | Wave 0 | Tokens defined; components ready for Wave 1 UI |
| Template catalog + animation library (seed data) | Wave 1 | Ready for fabrication in Wave 4 |
| Content schema TypeScript types | Wave 0–1 | Shared between editor, player, fabrication |
| Compliance provisioning wizard UI | Wave 1 (late) | Compliance engine entities ready in S10 |
| Mobile player responsive testing harness | Wave 0 | Ready to validate player in S8 |

## 6. Definition of Done (per story)

- [ ] Code written with typing (no `any`, no `// @ts-ignore`).
- [ ] Service layer enforced — no UI→ORM imports.
- [ ] Tenant scope verified in every query.
- [ ] Acceptance criteria met (from `Acceptance_Criteria.md` or inline in `User_Stories.md`).
- [ ] Unit tests for service/repository; integration test for critical paths.
- [ ] Accessibility: axe-core passes; keyboard navigable; focus ring visible.
- [ ] Responsive: tested at 375px, 768px, 1024px, 1440px; zero overflow.
- [ ] RTL: tested with Arabic locale where applicable.
- [ ] PR reviewed; CI green; no type errors.
