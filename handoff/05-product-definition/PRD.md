# Product Requirements Document (PRD) — Euclid Pro

> **Phase:** 5 — Target Product Definition
> **Builds on:** Phase 2 requirements (with confirmed decisions) and Phase 4 prioritization.
> **Confirmed decisions baked in:** multi-tenant SaaS · vendor-provisioned-then-jointly-modifiable compliance engine · role model (Platform Admin + Tenant Admin/Author/Assessor‑Manager/Learner) · mobile-first delivery with later offline download · 17-language + RTL · scenario-rich interactions · internal failure/lapse re-assignment loop.
> **Companions:** `Target_Product_Definition.md`, `User_Roles.md`, `User_Journeys.md`, `Process_Flows.md`.

---

## 1. Product Vision

Euclid Pro is a multi-tenant, mobile-first training, competency, and compliance platform for safety-critical, frontline, and driver/fleet workforces. Each customer organization (tenant) operates in its own configured space, with a competency and compliance framework provisioned by Euclid Pro during onboarding and refined over time by both Euclid Pro and the tenant. The product delivers multilingual, scenario-rich training; tracks competencies and certifications against each tenant's own rules; and produces audit-ready compliance evidence.

**Positioning:** deeper than a generic LMS on safety pedagogy and compliance lifecycle; broader than a course player on competency management; specialized where SafetyCulture is general; and configurable per organization where competitors are comparatively fixed — without requiring an adjacent operations/inspections suite.

## 2. Target Users

| Persona | Context | Primary need |
| --- | --- | --- |
| Learner (frontline/driver) | Mobile, multilingual, often low-dwell-time | Complete assigned training/assessment quickly in their language, on a phone. |
| Tenant Administrator | Runs training for one organization | Author/assign/track; adjust the tenant's competency/compliance config over time. |
| Author / Instructional Designer | Builds content | Fast, expressive authoring with translation + narration. |
| Assessor / Manager | Oversees a team or verifies competency | See team coverage/gaps; (later) verify in-person competency. |
| Platform Administrator (Euclid Pro) | Cross-tenant operator | Onboard tenants, provision initial config, support, and modify config on request. |

## 3. Value Propositions

1. **Compliance that fits the organization.** A configurable engine, set up for each tenant and adjustable as regulations and operations change.
2. **Training that fits frontline reality.** Mobile-first, multilingual (17 languages incl. RTL), scenario-based, short-session friendly.
3. **Evidence, not spreadsheets.** Certificates with validity/expiry, recurring training, a competency matrix, and an audit trail — per-tenant.
4. **Closed loop without an operations suite.** Assessment failures and competency lapses automatically drive re-assignment.

## 4. Capability Summary (by area)

| Area | MVP (MUST) | Fast-follow (SHOULD) | Later (COULD) |
| --- | --- | --- | --- |
| Tenancy & access | Tenant isolation; role model; SSO-ready | SSO | Per-tenant role customization |
| Compliance engine | Vendor-provisioned config; competencies; cert rules; mappings; certificate issue/store/expiry | Competency matrix; recurring training + reminders | — |
| Authoring | 7 element types; training/assessment; AI translation; TTS; preview; verified publish | Content versioning | AI prompt-to-course; doc conversion; starter library |
| Delivery | Mobile-first gated player; 17-lang/RTL; failure→retraining | Learning paths | Offline download; gamification; social |
| Assignment | Filtered + bulk; due dates; notifications | — | Multi-channel notifications |
| Reporting | KPIs; per team/depot/designation/module; no mock data | Slide-level analytics; complete drill-down; server-side PDF | BI integration |
| Governance | Tenant-scoped audit; notifications | — | — |

## 5. Success Metrics (candidates)

- Time-to-onboard a new tenant (config provisioned → first assignment live).
- Course authoring time (idea → published), incl. translation/narration.
- Assignment completion rate and median time-to-complete on mobile.
- Compliance coverage: % workforce current on mandatory competencies per tenant.
- Recertification timeliness: % renewed before expiry.
- Reduction in administrative effort vs. ProDriver (qualitative + support tickets).

## 6. Non-Goals (this rebuild)

Inspections/audits, asset management, IoT/sensors, marketplace. The internal failure/lapse loop intentionally substitutes for SafetyCulture's operations-driven loop.

## 7. Release Approach

Follows the five-wave build order in `../04-gap-analysis/Feature_Prioritization.md`: Wave 0 foundations (tenancy, service layer, auth, hygiene) → Wave 1 core domain on tenancy → Wave 2 compliance differentiator → Wave 3 insight/reliability → Wave 4 reach/velocity (incl. offline) → Wave 5 optional engagement. MVP = Waves 0–2.

## 8. Constraints & Assumptions (carried)

- Mobile-first; offline is a later mobile-app feature (download-for-reference), not MVP.
- Initial tenant compliance config is vendor-led; subsequent edits available to Platform Admin and tenant admins.
- Open NFR targets (OR-8: scale, SLA, residency, accessibility level, retention) still to be set; they constrain Wave 0 tenancy/storage design and should be confirmed before Phase 7 finalization.
