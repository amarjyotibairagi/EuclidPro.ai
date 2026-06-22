# User Stories — Euclid Pro (MVP: Waves 0–2)

> **Phase:** 10 — Development Planning
> **Coverage:** Wave 0–2 stories in full (MVP). Wave 3–5 stories enumerated in `../12-machine-readable/feature_backlog.json` (Phase 12).
> **Format:** Story ID · Role · Story · Acceptance criteria (checklist) · Traces to reqs/rules.
> **Companion:** `Acceptance_Criteria.md` (expanded Given/When/Then for critical paths), `Epic_List.md`.

---

## Wave 0 — Foundations

### E-002 Auth & Session Unification

**US-002-01** As a **user**, I want to log in with my employee ID and password so that I can access my workspace securely.
- [ ] Employee ID + password → authenticated session (token cookie).
- [ ] Invalid credentials → clear error, no information leakage.
- [ ] Session is httpOnly, sameSite=lax, secure in prod, bounded lifetime.
- [ ] Required secrets missing at startup → process fails to start.
- Traces: FR-AUTH-1, NFR-SEC-1, BR-ID-1.

**US-002-02** As a **user**, I want logout to reliably end my session everywhere it is offered.
- [ ] Every logout button calls the logout endpoint AND clears the cookie.
- [ ] After logout, accessing any protected route redirects to login.
- Traces: FR-AUTH-4.

**US-002-03** As an **unauthenticated visitor**, I want to be redirected to login when I access any protected route (user or admin).
- [ ] Protection is uniform: admin AND learner surfaces are guarded.
- [ ] API routes return 401, not a redirect.
- Traces: FR-AUTH-5, BR-ACC-3, BR-ACC-4.

**US-002-04** As a **Platform Admin**, I want to impersonate a tenant user for support with a time-bounded session.
- [ ] Impersonation requires a reason; creates a bounded session.
- [ ] Exit restores the original identity.
- [ ] All impersonation actions are audited.
- Traces: FR-AUTH-6, BR-ID-7..8, AC-3..4.

### E-004 Multi-Tenancy Foundation

**US-004-01** As a **Platform Admin**, I want to create a new tenant so that a customer can begin onboarding.
- [ ] Tenant created with name, slug (unique), locale, languages, branding.
- [ ] Status defaults to ACTIVE.
- [ ] Credit balance initialized to 0.
- Traces: NFR-SCALE-1.

**US-004-02** As a **developer**, I want every tenant-scoped query to require `tenant_id` at compile time so that cross-tenant data leakage is impossible by accident.
- [ ] Repository layer refuses to build a query without tenant context.
- [ ] Cross-tenant access requires explicit PlatformAdmin capability and is audited.
- Traces: NFR-SCALE-1, AC-2, AC-4.

### E-005 Credit System

**US-005-01** As a **Tenant Admin / Author**, I want to see my tenant's credit balance and the cost of an operation before I confirm it.
- [ ] Balance shown in the workspace header or settings.
- [ ] Before any AI operation, a cost estimate is displayed with a confirm/cancel dialog.
- [ ] Insufficient balance blocks the operation with a clear message.
- Traces: BR-CR-2..5.

**US-005-02** As a **Platform Admin**, I want to top up a tenant's credits so that they can use AI features.
- [ ] Top-up recorded as a `CREDIT` / `TOP_UP` transaction.
- [ ] Balance updated atomically.
- [ ] Transaction visible in the tenant's ledger.
- Traces: BR-CR-6..7.

---

## Wave 1 — Core Domain

### E-010 Shared Content Schema

**US-010-01** As a **developer**, I want one typed content schema shared between editor and player so that content renders identically in both.
- [ ] Schema defines training section, assessment section, 7 element types, per-element translations overlay.
- [ ] Editor serializes to this schema; player deserializes from it.
- [ ] Source-language text is never overwritten by translations.
- Traces: FR-DEL-10, BR-LOC-2.

### E-011 Module Authoring

**US-011-01** As an **Author**, I want to create a module with training and assessment sections so that learners complete both.
- [ ] Single module entity; no linked TRAINING/TEST mechanism.
- [ ] Training section + assessment section in one content schema.
- Traces: FR-AUTH-MOD-1..2, BR-MOD-2.

**US-011-02** As an **Author**, I want to publish a module version that becomes immutable so that assigned learners always see a stable version.
- [ ] Publish requires current-password verification.
- [ ] Readiness warnings surface (missing translations/audio) but allow publish with ack.
- [ ] Published version is immutable; new edits create a new DRAFT.
- [ ] `Module.current_published_version_id` updated; learners notified.
- Traces: FR-AUTH-MOD-8..10, BR-MOD-5..8.

**US-011-03** As an **Author**, I want to preview my module in a mobile simulator so that I can see exactly what the learner sees.
- [ ] Preview renders the shared content schema in a phone-shaped frame.
- [ ] RTL preview available when a RTL language is selected.
- Traces: FR-AUTH-MOD-7.

### E-012 Core Delivery / Player

**US-012-01** As a **Learner**, I want to choose my language and see the entire UI and module content in that language (with RTL where applicable).
- [ ] Language gateway on first visit; preference saved.
- [ ] RTL languages render mirrored layout, correct text alignment, mirrored directional icons.
- [ ] Missing translation → source-language fallback, not blank.
- Traces: FR-DEL-1, FR-I18N-1, BR-LOC-1..2.

**US-012-02** As a **Learner on a phone**, I want to complete training and assessments in a mobile-optimized, full-screen player with no horizontal overflow.
- [ ] Player renders full-screen, portrait-optimized.
- [ ] Touch targets ≥48px; narration controls large and accessible.
- [ ] No horizontal overflow at any viewport width (375px–1440px+).
- [ ] Safe-area insets for notched devices.
- Traces: FR-DEL-2..5, zero-overflow rules.

**US-012-03** As a **Learner**, I want to be gated from the assessment until I complete training so that I absorb the material first.
- [ ] Test button disabled/locked until training_status = COMPLETED.
- [ ] Training slide advances only when all gate conditions met (audio, animations, quizzes, sequences).
- Traces: FR-DEL-3..5, BR-LC-1..2.

**US-012-04** As a **Learner**, I want my failed assessment to reset my training so that I retake the material before trying again.
- [ ] FAILED → training_status reset to NOT_STARTED, completion_date cleared.
- [ ] Failure count ≥ threshold → admin critical alert.
- Traces: FR-DEL-8..9, BR-LC-5..6.

### E-013 Users, Master Data & Assignment

**US-013-01** As a **Tenant Admin**, I want to assign modules to filtered users with an optional due date, duplicate-safe.
- [ ] Filter by search, team, designation, depot, assigned location.
- [ ] Select modules + due date (presets +7/+14/+30 or custom).
- [ ] Bulk create skips existing active assignments.
- [ ] Each learner notified.
- Traces: FR-ASG-1..6, BR-ASG-1..4.

**US-013-02** As a **Tenant Admin on a tablet**, I want to manage users and assignments with a fully responsive layout.
- [ ] Sidebar becomes drawer overlay; tables scroll inside containers; no page overflow.
- [ ] All touch targets ≥44px; filter bars wrap, not clip.
- Traces: responsive rules, zero-overflow mandate.

**US-013-03** As a **Tenant Admin**, I want to import users by CSV with a guided wizard so that I can onboard a workforce quickly.
- [ ] Upload → Map → Preview → Process → Complete.
- [ ] Imported users are pending until credential set.
- [ ] Duplicate employee IDs rejected.
- Traces: FR-USR-3, BR-ID-2..3.

---

## Wave 2 — Compliance Differentiator

### E-020 Competency & Compliance Engine

**US-020-01** As a **Platform Admin**, I want to provision a tenant's initial competency framework during onboarding so that their compliance rules are configured before training begins.
- [ ] Stepped wizard: competencies → rules → mappings → review → commit.
- [ ] Creates CompetencyFrameworkVersion 1, audited.
- [ ] Framework is active immediately.
- Traces: FR-CMP-5, BR-CMP-1, process P1.

**US-020-02** As a **Tenant Admin**, I want to modify my tenant's competency framework (post-baseline) so that I can adapt to regulatory changes.
- [ ] Edits create a new framework version (old version retained for audit).
- [ ] Active version switches atomically.
- [ ] Issued certificates retain their original framework version reference.
- Traces: BR-CMP-6, C-CMP-1..2.

**US-020-03** As a **Tenant Admin**, I want to view a competency matrix showing who is compliant/lapsing/lapsed/unknown for each competency.
- [ ] Grid view: users × competencies, color-coded cells with status icons.
- [ ] Filterable by team, designation, location, competency.
- [ ] Click cell → popover with certificate details and re-assign CTA.
- [ ] Responsive: tablet horizontal-scrollable; mobile = card-per-user.
- Traces: FR-RPT-7, FR-CMP-3.

### E-021 Certificate Lifecycle

**US-021-01** As a **system**, I want to automatically issue a certificate when a learner meets tenant-defined conditions so that compliance is evidenced without manual work.
- [ ] Conditions evaluated from CertificationRule (e.g., test PASSED).
- [ ] Certificate stored with validity period, framework version, certificate number.
- [ ] ComplianceState updated to COMPLIANT.
- Traces: FR-CMP-1, BR-CMP-2.

**US-021-02** As a **Learner**, I want to see my certificates and their expiry dates so that I know my compliance status.
- [ ] Certificate cards with valid/expiring/expired badges and color-coded top borders.
- [ ] Mobile-friendly card layout.
- Traces: cert.listMine API.

### E-023 Internal Closed Loop

**US-023-01** As a **system**, I want to auto-reassign training when a certificate expires or a competency lapses so that the gap is closed without admin intervention.
- [ ] ComplianceEngine detects lapse → determines required modules from mappings → creates assignment (source=AUTO_LAPSE, duplicate-safe) → notifies learner → matrix reflects gap until cleared.
- Traces: process P7, BR-LC-5..6.

---

> **Wave 3–5 stories** are enumerated in `../12-machine-readable/feature_backlog.json` with the same ID/trace convention. They cover: slide-level analytics, server-side reporting, AI fabrication pipeline, translation/narration (credit-gated), learning paths, SSO, offline mobile, public API, gamification, and in-person verification.
