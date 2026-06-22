# Business Requirements Document (BRD) — Euclid Pro

> **Phase:** 2 — Business Requirements Extraction
> **Status:** Draft for autonomous progression (open requirements flagged where source docs are silent)
> **Inputs:** `../01-document-ingestion/Existing_System_Assessment.md` (Phase 1) and the reverse-engineering uploads.
> **Constraint:** No technical design in this document. Entities, APIs, and schemas are out of scope until Phase 7+.
> **Convention:** `[DOCUMENTED]` = grounded in uploaded ProDriver docs. `[OPEN]` = gap from Phase 1 §13, carried as an assumption to be confirmed. `[VISION]` = derived from the Euclid Pro master prompt's stated scope.

---

## 1. Purpose

Euclid Pro is the planned rebuild of ProDriver v2 into an enterprise training, competency, and compliance platform for safety-critical, frontline, and deskless workforces. This BRD captures *what the business needs the platform to do*, independent of how it will be built, so that downstream phases design once and build once.

## 2. Background

ProDriver v2 is a working single-tenant LMS focused on HSSE and driver/fleet safety training for a transport operator. It already delivers multilingual, slide-based modules with auto-translation and narration, assignment and progress tracking, admin reporting, audit logging, and master-data management `[DOCUMENTED]`. The rebuild aims to preserve those strengths while resolving documented architectural, naming, security, and data-quality debt, and to expand toward competency and compliance management as first-class capabilities `[VISION]`.

## 3. Business Objectives

| ID | Objective | Source |
| --- | --- | --- |
| BO-1 | Deliver compliant safety/HSE training to a distributed, multilingual workforce reliably and on any device. | `[DOCUMENTED]` / `[VISION]` |
| BO-2 | Reduce administrative effort in authoring, assigning, and tracking training. | `[DOCUMENTED]` |
| BO-3 | Provide trustworthy compliance evidence (records, certificates, audit trail) for regulators and internal governance. | `[VISION]` / `[OPEN]` |
| BO-4 | Manage workforce competencies, not just course completions. | `[VISION]` / `[OPEN]` |
| BO-5 | Minimize rework by replacing scattered server-action logic with clear service and data boundaries. | `[DOCUMENTED]` |
| BO-6 | Support enterprise scale and (potentially) multiple operating units/tenants. | `[VISION]` / `[OPEN]` |

## 4. Stakeholders

| Stakeholder | Interest |
| --- | --- |
| Workforce learner (current BASIC role) | Complete assigned training/assessments in their language on a phone. |
| Training administrator (current ADMIN role) | Author, assign, track, and report on training. |
| HSSE / compliance owner | Evidence of completion, certification validity, recertification. `[OPEN]` |
| Operations / team leads | Visibility into their team's progress and gaps. `[VISION]` |
| Platform operator / IT | Secure, maintainable, well-bounded system. `[DOCUMENTED]` |
| Content author / instructional designer | Expressive, efficient authoring with translation and narration. `[DOCUMENTED]` |

> **Open requirement OR-ROLE-1:** Current system has only BASIC/ADMIN. The stakeholder list implies finer roles (author, reviewer, team lead, compliance/auditor). Confirm the target role taxonomy in Phase 5.

## 5. Scope

### 5.1 In scope (target)
- Authoring of multilingual, interactive, slide-based modules (training + assessment). `[DOCUMENTED]`
- AI translation and TTS narration across the supported languages. `[DOCUMENTED]`
- Assignment (individual, bulk, filtered) with due dates and notifications. `[DOCUMENTED]`
- Gated training/assessment delivery with pass/fail logic. `[DOCUMENTED]`
- Progress, scoring, and completion tracking. `[DOCUMENTED]`
- Admin dashboard, reporting, drill-down, and exports. `[DOCUMENTED]`
- Audit logging and in-app notifications. `[DOCUMENTED]`
- Master data (teams, designations, depots, work-zones). `[DOCUMENTED]`
- User management incl. CSV import and self-registration. `[DOCUMENTED]`
- A **tenant-scoped, vendor-provisioned** competency & compliance framework: Euclid Pro (Platform Administrator) sets each tenant's initial competencies, required certifications, validity/recertification rules, and mappings during onboarding; the Platform Administrator and the tenant's admins can both modify them afterward. The engine is built-in; the rule content is the organization's. `[CONFIRMED 2026-06-05]`
- Certificate issuance, validity, and recertification, driven by tenant-defined rules. `[CONFIRMED]`
- **Multi-tenant SaaS:** organizations subscribe and operate in an isolated, self-configured space. `[CONFIRMED 2026-06-05]`

### 5.2 Candidate scope (confirm)
- Native mobile and/or offline learning. `[OPEN]`
- Email/SMS/push notification channels. `[OPEN]`
- External content interoperability (SCORM/xAPI) and content import. `[OPEN]`

### 5.3 Out of scope (this rebuild, unless confirmed)
- Inspection/audit operations tooling (a major SafetyCulture surface) — not present in ProDriver and not in the stated Euclid Pro pillars. `[VISION]`
- Asset management, IoT/sensors, issue/work-order management. `[VISION]`

## 6. High-Level Requirements (summary; enumerated in `Requirements_Catalog.md`)

- **Authoring** — create/edit modules with seven element types, manage training & assessment sections, generate translations and audio, preview, and publish with verification. `[DOCUMENTED]`
- **Delivery** — language gateway, gated player with audio, quiz/interaction handling, completion and scoring, failure-driven retraining. `[DOCUMENTED]`
- **Assignment** — filterable user selection, module selection, due-date presets, duplicate-safe bulk assignment, learner notifications. `[DOCUMENTED]`
- **Tracking & reporting** — KPIs, status distributions, per-team/depot/designation/module analytics, drill-downs, CSV/PDF export. `[DOCUMENTED]`
- **Identity & access** — employee-ID login, self-registration, sessions, role-based route protection, impersonation for support. `[DOCUMENTED]`
- **Governance** — audit trail, notifications, master-data management. `[DOCUMENTED]`
- **Compliance & competency** — certificate lifecycle, recertification, competency mapping and matrices. `[OPEN]`

## 7. Constraints

| ID | Constraint | Source |
| --- | --- | --- |
| C-1 | Must support 17 languages incl. RTL (Arabic, Urdu, Pashto). | `[DOCUMENTED]` |
| C-2 | Delivery target is mobile-styled, frontline workforce. | `[DOCUMENTED]` |
| C-3 | Required secrets must be validated at startup (no fallback secrets). | `[DOCUMENTED]` (risk to fix) |
| C-4 | Route protection must be uniform across user and admin surfaces. | `[DOCUMENTED]` (risk to fix) |
| C-5 | Authoring, published, and runtime module data must be separated. | `[DOCUMENTED]` (recommendation) |
| C-6 | Reporting should be reliable at enterprise scale (prefer server-side generation). | `[DOCUMENTED]` (recommendation) |

## 8. Assumptions

- A-1: The transport/HSSE domain remains primary, but the platform should not hard-code a single operator's branding. `[VISION]`
- A-2: The proprietary slide content schema continues, evolved into a shared typed contract between editor and player. `[DOCUMENTED]`
- A-3: PostgreSQL + object storage + an AI translation/TTS pipeline remain the backbone. `[DOCUMENTED]`

## 9. Risks (business-level)

- Scope expansion to competency/compliance/multi-tenant without confirmed requirements re-introduces the "build first, redesign later" problem the project exists to avoid. **Mitigation:** resolve every `[OPEN]` item before Phase 7 data modeling.
- Carrying forward documented data-quality defects (e.g., `completion_date` naming, department/team conflation) into the rebuild. **Mitigation:** track each as a must-resolve item (Phase 1 §14).

## 10. Open Requirements Register (must close before Phase 7)

| ID | Question |
| --- | --- |
| OR-1 | What compliance standards/certification rules apply (validity periods, recertification cadence, retention)? **→ RESOLVED 2026-06-05: tenant-defined, not generalized. Platform provides a configurable engine; each organization sets its own rules.** |
| OR-2 | Is Euclid Pro multi-tenant? **→ RESOLVED 2026-06-05: yes, multi-tenant SaaS; organizations subscribe and self-configure.** |
| OR-3 | What is the competency model? **→ RESOLVED 2026-06-05: configurable per tenant. Competencies, levels, required certs, and mappings are defined by each organization, not hard-coded.** |
| OR-4 | Is native mobile and/or offline learning required? |
| OR-5 | Which notification channels beyond in-app (email/SMS/push)? |
| OR-6 | Is certificate generation/verification required, and in what format? |
| OR-7 | Is SCORM/xAPI or external-LMS import required? |
| OR-8 | What are the non-functional targets (scale, SLA, data residency, accessibility level, audit retention)? |
| OR-9 | What is the target role taxonomy beyond BASIC/ADMIN? **→ RESOLVED 2026-06-05: cross-tenant Platform Administrator + per-tenant Tenant Administrator, Author, Assessor/Manager, Learner.** |
