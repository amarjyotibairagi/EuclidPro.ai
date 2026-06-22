# Acceptance Criteria — Euclid Pro (Critical Paths)

> **Phase:** 10 — Development Planning
> **Coverage:** Expanded Given/When/Then for the highest-risk, most-complex stories. Simpler stories use checklist ACs inline in `User_Stories.md`.
> **Convention:** AC-{storyId}-{seq}. Each traces to business rules from `../02-business-requirements/Business_Rules.md`.

---

## AC-002-03: Uniform Route Protection

**Given** an unauthenticated user
**When** they request any route under `/app/*`, `/studio/*`, `/manager/*`, `/learn/*`, `/console/*`, or `/api/v1/*` (excluding `/auth/login`, `/auth/register`)
**Then** the system returns 401 (API) or redirects to `/login` (page) — no route is unprotected.

**Given** a LEARNER user
**When** they request an ADMIN-only route (e.g., `/app/users`, `/app/compliance`)
**Then** the system redirects to `/learn/dashboard` — never shows a forbidden admin page.

**Given** a TENANT_ADMIN user
**When** they request a PLATFORM route (e.g., `/console/tenants`)
**Then** the system returns 403 — tenant roles cannot access platform surfaces.

> Traces: BR-ACC-1..4, FR-AUTH-5.

---

## AC-004-02: Tenant Isolation at Query Level

**Given** a service operation for any tenant-scoped entity
**When** the repository layer builds a query
**Then** it MUST include `WHERE tenant_id = :resolvedTenantId` — a query without `tenant_id` MUST fail at compile time or throw at runtime before execution.

**Given** a Platform Admin performing a cross-tenant operation
**When** they access tenant data
**Then** the access is explicit (tenant ID parameter), audited, and uses a separate DB role that bypasses RLS.

> Traces: NFR-SCALE-1, C-TEN-1..2, AC-2, AC-4.

---

## AC-005-01: Credit Pre-Check and Deduction

**Given** a Tenant Admin/Author initiating an AI operation (fabrication/translation/narration)
**When** the system computes the estimated credit cost
**Then** it displays: "This will use X credits (balance: Y). Proceed?" with Confirm/Cancel.

**Given** the tenant's balance (Y) is less than the estimated cost (X)
**When** the user attempts to confirm
**Then** the operation is BLOCKED with: "Insufficient credits (need X, have Y). Contact your administrator."

**Given** the user confirms and the operation starts
**When** the system reserves credits
**Then** `credit_transactions` records a DEBIT reservation with `balance_after` updated atomically.

**Given** the operation completes successfully
**Then** the reservation is committed (final).

**Given** the operation fails
**Then** the reservation is released; `balance_after` restored; a REFUND transaction recorded.

> Traces: BR-CR-1..7.

---

## AC-011-02: Publish Immutability

**Given** an Author clicking Publish on a DRAFT version
**When** the system prompts for password re-verification
**Then** the Author must enter their current password; wrong password → publish blocked.

**Given** the password is verified and readiness warnings exist (e.g., missing translations for 3 languages)
**When** the system shows warnings
**Then** the Author can acknowledge and proceed, or cancel.

**Given** the Author proceeds
**Then** the version status transitions to PUBLISHED, `published_at` and `published_by` are set, `Module.current_published_version_id` is updated, and a `module.published` event fires.

**Given** a PUBLISHED version exists
**When** any UPDATE or DELETE is attempted on that row (excluding status→ARCHIVED)
**Then** the operation is REJECTED (service layer guard + DB trigger).

> Traces: BR-MOD-5..8, C-MOD-2..3, FR-AUTH-MOD-8..10.

---

## AC-012-02: Zero Horizontal Overflow on Mobile Player

**Given** the player is loaded on a 375px-wide viewport (smallest supported phone)
**When** any slide is rendered (text, image, quiz, sequence-sorter, split-second, video, image-slider)
**Then** `document.body.scrollWidth <= window.innerWidth` — no horizontal scrollbar appears.

**Given** any interactive element (quiz option, sequence drag handle, advance button)
**When** rendered on a touch device
**Then** the element's computed size is ≥48×48px.

**Given** the player is loaded on a notched device (iPhone with safe areas)
**When** the bottom controls render
**Then** they respect `env(safe-area-inset-bottom)` — controls are never obscured by the home indicator.

> Traces: zero-overflow mandate, ../09-ux-design/Design_System.md §10.7, ../09-ux-design/Wireframe_Specifications.md §3.3.

---

## AC-012-04: Failed Assessment Resets Training

**Given** a Learner submits an assessment and their score < pass_marks
**When** the system processes the FAILED result
**Then:**
1. `test_status` = FAILED, `marks_obtained` recorded.
2. `training_status` reset to NOT_STARTED, `completion_date` cleared (canonical name, never `completed_date`).
3. The Learner's dashboard shows the module back in Pending with Training unlocked and Test locked.
4. `assignment.failed` event published.

**Given** the Learner's cumulative failure count for this module crosses the configured threshold
**Then** a `delivery.failure.threshold_crossed` event fires → admin CRITICAL notification created → auto-reassignment considered per compliance rules.

> Traces: BR-LC-4..6, C-LC-1..2, FR-DEL-7..9.

---

## AC-020-01: Compliance Framework Provisioning

**Given** a Platform Admin is onboarding a new tenant
**When** they open the compliance provisioning wizard
**Then** the wizard presents 5 steps: Competencies → Rules → Mappings → Review → Commit.

**Given** the PA defines competencies with optional levels, certification rules with validity periods and recert cadence, and mappings to modules/roles
**When** they click Commit
**Then:**
1. A new `CompetencyFrameworkVersion` (v1) is created, immutable.
2. `CompetencyFramework.active_version_id` points to v1.
3. An audit log records the provisioning with actor=PlatformUser and full before/after JSON.
4. A `tenant.config.compliance.published` event fires.

> Traces: FR-CMP-5, BR-CMP-1, BR-CMP-6, process P1.

---

## AC-023-01: Internal Closed Loop (Auto Re-Assignment on Lapse)

**Given** a certificate's `valid_until` date has passed
**When** the daily `CertificateService.expirySweep()` runs
**Then:**
1. Certificate status → EXPIRED; `certificate.expired` event published.
2. ComplianceEngine receives the event → evaluates user → `ComplianceState` → LAPSED.
3. `compliance.lapse.detected` event published.
4. AssignmentService receives the event → determines required module(s) from competency→module mapping.
5. Creates assignment (source=AUTO_LAPSE, duplicate-safe) → notifies learner.
6. Competency matrix reflects the gap (red/lapsed) until the learner completes the re-assignment and a new certificate is issued.

> Traces: process P6→P7, BR-CMP-3..5, event catalog.

---

## AC-013-02: Tablet Responsive Admin

**Given** a Tenant Admin accesses the admin workspace on a 768px tablet (portrait)
**When** any page renders
**Then:**
1. Sidebar is hidden; hamburger icon opens a drawer overlay (not push layout).
2. KPI cards reflow to 2×2.
3. Tables scroll horizontally inside their container; page does not scroll horizontally.
4. Filter bars wrap to multiple rows; no clipping.
5. All touch targets ≥44px.
6. Modals render centered at max-width 90vw, not exceeding viewport.

**Given** the tablet rotates to landscape (1024px)
**When** the layout adjusts
**Then:** charts may render 2-col; tables have more room but still scroll inside container; no overflow.

> Traces: ../09-ux-design/Wireframe_Specifications.md §3.2, §3.4, ../09-ux-design/Design_System.md §10.
