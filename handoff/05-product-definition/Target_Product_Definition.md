# Target Product Definition — Euclid Pro

> **Phase:** 5 — Target Product Definition
> **Purpose:** Define the product's functional modules, how they relate, and the tenancy/configuration model that underpins them. Functional (domain) modules — not technical services (those are Phase 8).
> **Companions:** `PRD.md`, `User_Roles.md`, `User_Journeys.md`, `Process_Flows.md`.

---

## 1. Product Principles

1. **Tenant-isolated by default.** Every record, asset, and configuration belongs to exactly one tenant (the Platform Administrator operates across tenants explicitly).
2. **Configuration over code.** Competencies, certification rules, and mappings are data, edited through admin UI — never code or redeploys.
3. **Vendor-provisioned, tenant-refined.** Euclid Pro sets the initial compliance baseline with the tenant; both sides can adjust it later.
4. **Mobile-first.** The learner experience targets phones first; offline download is a later enhancement.
5. **Evidence-grade.** Completion, certification, and competency state are auditable and reportable per tenant.
6. **Closed loop internally.** Failures and lapses drive re-assignment without an external operations product.
7. **Specialized depth.** Scenario-rich interactions and multilingual/RTL support are first-class, not add-ons.

## 2. Functional Modules

### M1 — Tenancy & Onboarding
Tenant provisioning, branding, and the onboarding workflow where the Platform Administrator configures the tenant's initial compliance framework with the customer. Owns tenant lifecycle (active/suspended) and tenant-level settings.

### M2 — Identity & Access
Authentication, sessions, the layered role model, and uniform access control across all surfaces. Includes support impersonation. Tenant-scoped users plus the cross-tenant Platform Administrator.

### M3 — Master Data
Teams (unified team/department concept), designations, locations (home depot / assigned work-zone) — all tenant-scoped. Referential-safe deletion.

### M4 — Competency & Compliance Engine *(differentiator)*
The configurable core: define competencies and levels, certification rules (validity periods, recertification cadence), and mappings from competencies to modules/roles. Initially provisioned by Euclid Pro per tenant; versioned and editable by Platform Admin and tenant admins. Evaluates a worker's compliance state and emits lapse/expiry signals.

### M5 — Certificate Lifecycle
Issues certificates when tenant-defined conditions are met; stores and verifies them; tracks expiry; triggers pre-expiry reminders and recurring training per the tenant's cadence.

### M6 — Content Authoring
Module maker: training + assessment sections; seven interactive element types (text, image/icon, video, quiz, image-slider, sequence-sorter, split-second); per-element styling; mobile-simulator preview; AI translation and TTS narration across 17 languages; verified publish; content versioning (published versions immutable). Later: AI prompt-to-course and document conversion.

### M7 — Content Repository & Storage
Catalog of modules with separated **draft / published / runtime** representations and deterministic, versioned asset storage (content snapshots, media, audio, translations).

### M8 — Assignment
Filtered workforce selection (search, team, designation, depot, assigned location), individual and bulk assignment, due dates (presets), duplicate-safe creation, learner notifications. Compliance-driven auto-assignment is fed by M4/M5 signals.

### M9 — Learning Delivery *(mobile-first)*
Language gateway, learner dashboard (pending/completed), gated training/assessment player with narration, interactions, and the advance-gate rules; scoring; failure→retraining. Later: offline module download for reference.

### M10 — Reporting & Analytics
KPIs, status distributions, per team/depot/designation/module breakdowns, competency/training matrix, slide-level analytics, complete drill-downs, server-side report/PDF generation, CSV exports. No mock data in production.

### M11 — Notifications
Typed (critical/operational/info), targeted (user/role/broadcast), in-app baseline; channel adapters (email/SMS/push) later, pending OR-5.

### M12 — Audit & Governance
Tenant-scoped audit trail of security-relevant and data-changing actions; searchable, filterable, exportable.

### M13 — Integration & API *(later)*
Public API, SSO/IdP, BI export, and external-content import.

## 3. Module Relationship Overview

```
M1 Tenancy ── scopes ──► all modules
M2 Identity ── gates ──► all modules
M3 Master Data ──► M8 Assignment, M10 Reporting
M4 Compliance Engine ──► M5 Certificates, M8 auto-assignment, M10 matrix
M6 Authoring ──► M7 Repository ──► M9 Delivery
M9 Delivery ──► (results) ──► M4/M5 (competency & cert state), M10 Reporting, M12 Audit
M5 Certificates ──► M11 Notifications (expiry/recert), M8 (recurring re-assignment)
M9 failures/M4 lapses ──► M8 auto re-assignment   ← internal closed loop
All modules ──► M12 Audit
```

## 4. Tenancy & Configuration Model

- **Isolation:** every domain record carries tenant scope; cross-tenant access is exclusive to the Platform Administrator and is audited.
- **Onboarding (M1):** Platform Admin creates the tenant, then provisions its initial M4 competency/compliance configuration in consultation with the customer.
- **Ongoing change:** Platform Admin and the tenant's admins both edit M4/M5 configuration; changes are versioned so historical compliance decisions remain explainable.
- **Branding & master data:** per tenant; the platform must not hard-code any single operator's branding (unlike current ProDriver).

## 5. Carry-Forward From ProDriver (do not regress)

Scenario element types (split-second, sequence-sorter), 17-language + RTL pipeline, AI translation + TTS, gated player logic, failure-reset rule, assignment filtering, audit/notifications/master-data — all retained, re-homed under the tenant-scoped, service-layered architecture, with the documented defects (Phase 1 §12) fixed during the move.
