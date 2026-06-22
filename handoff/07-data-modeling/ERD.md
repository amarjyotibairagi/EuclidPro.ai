# Entity-Relationship Diagram — Euclid Pro

> **Phase:** 7 — Data Modeling
> **Companions:** `Database_Architecture.md` (decisions, conventions, ops), `database_schema.json` (machine-readable).
> **Tenancy:** shared schema, every tenant-owned table carries `tenant_id` NOT NULL; cross-tenant tables are explicitly few and called out.
> **Mapping:** modules referenced as M1–M13 from `../05-product-definition/Target_Product_Definition.md`.

---

## 1. Entity Catalog

### 1.1 Platform & Tenancy (M1)
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `Tenant` | no (is the scope) | A customer organization. |
| `TenantSetting` | yes | Per-tenant settings (locale defaults, password policy, languages enabled, branding refs). |
| `PlatformUser` | no | Euclid Pro staff with cross-tenant capabilities. |
| `PlatformUserAction` | no | Cross-tenant impersonation/onboarding events (also audited in `AuditLog`). |

### 1.2 Identity & Access (M2)
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `User` | yes | Per-tenant identity (incl. learners, authors, admins, managers). |
| `Role` | yes | Per-tenant role definitions; seeded with the canonical five (`TENANT_ADMIN`, `AUTHOR`, `ASSESSOR_MANAGER`, `LEARNER`, plus `TEST_ACCOUNT`). |
| `UserRole` | yes | Many-to-many user↔role grants. |
| `ImpersonationSession` | yes | Bounded support sessions; actor is `PlatformUser` or `User`. |

### 1.3 Master Data (M3)
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `Team` | yes | Unified team concept (resolves ProDriver team/department conflation). |
| `Designation` | yes | Job role/title within the tenant. |
| `Location` | yes | Typed `HOME` (depot) or `ASSIGNED` (work-zone). |

### 1.4 Competency & Compliance Engine (M4) — versioned configuration
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `CompetencyFramework` | yes | One per tenant; points at the active version. |
| `CompetencyFrameworkVersion` | yes | Immutable snapshot of the tenant's config (provisioned at onboarding; new versions on edit). |
| `Competency` | yes | A competency definition within a framework version. |
| `CompetencyLevel` | yes | Optional graded levels per competency (e.g., novice/competent/expert). |
| `CertificationRule` | yes | Validity period + recert cadence + issuance conditions, per framework version. |
| `CompetencyMapping` | yes | Maps a competency (at a required level) to required Module(s) and/or Role(s). |
| `ComplianceState` | yes | Materialized per-user per-competency status (`COMPLIANT`/`LAPSING`/`LAPSED`/`UNKNOWN`) for fast matrix queries. |

### 1.5 Certificate Lifecycle (M5)
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `Certificate` | yes | An issued credential tied to a `User`, `ModuleVersion`, `CertificationRule`, and `CompetencyFrameworkVersion` (for historical explainability). |
| `CertificateReminder` | yes | Scheduled/sent pre-expiry and expiry notifications per certificate. |

### 1.6 Content (M6 authoring, M7 repository) — single schema, three representations
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `Module` | yes | The stable module concept; has many `ModuleVersion`s; points at the current published version. |
| `ModuleVersion` | yes | Versioned content; `DRAFT` is mutable, `PUBLISHED` is immutable, `ARCHIVED` is read-only history. Holds `total_marks`/`pass_marks` and the typed content JSON. **Content is authored in a source language; translations are separate overlays per language (never overwriting source text), added as an optional credit-consuming step by the trainer. The player falls back to source text when a translation is missing.** |
| `ModuleAsset` | yes | Media/audio/translation assets keyed deterministically per version per language. |
| `Translation` | yes | Optional row-level translations if not embedded in content JSON. |

> **Resolves documented defects:** removes the dual `ModuleType TRAINING/TEST` + linked-module mechanism (a single Module owns both training and assessment sections inside its versions); removes the `'TE'` legacy type.

### 1.7 Assignment & Delivery (M8, M9)
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `Assignment` | yes | A directive that a user must take a module. Multiple over time for recurring/recert (one active per user+module). Carries `source` (`MANUAL`/`AUTO_RECURRENCE`/`AUTO_LAPSE`/`AUTO_FAILURE`). |
| `AssignmentProgress` | yes | Operational state of one assignment: training/test status, score, current slide, completion timestamp. |
| `PlayerEvent` | yes | Append-only stream for slide-level analytics (view, start, complete, quiz answer, sequence result). |

> **Resolves documented defect:** canonical name is `completion_date` everywhere (no `completed_date` variant).

### 1.8 Notifications, Audit, Integration (M11, M12, M13)
| Entity | Tenant-scoped? | Purpose |
| --- | --- | --- |
| `Notification` | yes (nullable for platform-level) | Typed, targeted (user/role/broadcast), with read state. |
| `NotificationDelivery` | yes | Channel-level dispatch record (in-app, later email/SMS/push). |
| `AuditLog` | yes (nullable for platform) | Append-only; actor (`User` or `PlatformUser`), action, target, before/after JSON, timestamp. |
| `IntegrationConfig` *(later)* | yes | SSO/API/BI configuration per tenant. |
| `ApiKey` *(later)* | yes | Tenant-issued API credentials. |

---

## 2. Key Relationships (text ERD)

```
Tenant 1───* TenantSetting
Tenant 1───* User                    User *───1 Team, Designation
                                     User *───1 Location (home)
                                     User *───1 Location (assigned)
Tenant 1───* Role  *───* User (via UserRole)
PlatformUser 1───* ImpersonationSession *───1 User

Tenant 1───1 CompetencyFramework 1───* CompetencyFrameworkVersion (active_version_id ↑)
CompetencyFrameworkVersion 1───* Competency 1───* CompetencyLevel
CompetencyFrameworkVersion 1───* CertificationRule
CompetencyFrameworkVersion 1───* CompetencyMapping
  CompetencyMapping *───1 Competency
  CompetencyMapping *───1 Module          (required module)
  CompetencyMapping *───1 Role            (target role — optional)
  CompetencyMapping  ──  required_level → CompetencyLevel

User 1───* ComplianceState *───1 Competency   (computed by M4 engine)

Module 1───* ModuleVersion (current_published_version_id ↑)
ModuleVersion 1───* ModuleAsset
ModuleVersion 1───* Translation  (or embedded in content JSON)

User 1───* Assignment *───1 ModuleVersion *───1 Module
Assignment 1───1 AssignmentProgress
Assignment 1───* PlayerEvent

Assignment 1───? Certificate          (issuance, when rule conditions met)
Certificate *───1 CertificationRule
Certificate *───1 CompetencyFrameworkVersion (historical context)
Certificate 1───* CertificateReminder

Notification *───1 User (recipient) | *───1 Role (target) | broadcast
AuditLog *───1 User (actor) | *───1 PlatformUser (actor)
```

## 3. Constraints & Invariants

- **C-TEN-1** Every tenant-owned table has `tenant_id NOT NULL`. All "natural" uniqueness is scoped by tenant.
- **C-TEN-2** Unique within tenant: `User.employee_id`, `Module.slug`, `Team.name`, `Designation.name`, `Location.name+type`, `Role.code`, `Competency.code` (per framework version).
- **C-MOD-1** `ModuleVersion.pass_marks ≤ ModuleVersion.total_marks` (DB check).
- **C-MOD-2** `ModuleVersion.status = PUBLISHED` rows are immutable (enforced in service layer + trigger).
- **C-MOD-3** `Module.current_published_version_id` references a `PUBLISHED` version of the same `Module`.
- **C-ASG-1** At most one **active** `Assignment` per `(tenant_id, user_id, module_id)`. "Active" = progress not terminal (not COMPLETED-and-PASSED). Multiple historical rows are allowed for recurring/recert.
- **C-ASG-2** `Assignment.module_version_id` references a `PUBLISHED` version at the time of assignment (snapshot for stability).
- **C-LC-1** A `Test`-mode `AssignmentProgress` may only advance from `NOT_STARTED` if the same assignment's training is `COMPLETED` (BR-LC-1).
- **C-LC-2** A `Test FAILED` transition resets training to `NOT_STARTED` and clears `completion_date` on the same row (BR-LC-5).
- **C-CMP-1** Edits to a `CompetencyFrameworkVersion` are forbidden once created; changes create a new version (parallel to module versioning).
- **C-CMP-2** `CompetencyFramework.active_version_id` references a version of the same framework.
- **C-CRT-1** `Certificate.valid_until` derived from `CertificationRule.validity_period_days` at issuance; subsequent rule edits do not retroactively change issued certificates (the certificate keeps its `competency_framework_version_id`).
- **C-AUD-1** `AuditLog` is append-only; updates and deletes are not permitted.

## 4. Indexes (notable)

- `User (tenant_id, employee_id)` UNIQUE
- `Module (tenant_id, slug)` UNIQUE; `ModuleVersion (module_id, version_no)` UNIQUE
- `Assignment (tenant_id, user_id, module_id)` partial UNIQUE WHERE active
- `AssignmentProgress (assignment_id)` UNIQUE (1:1)
- `Certificate (tenant_id, user_id, status, valid_until)` for matrix and expiry sweep
- `PlayerEvent (assignment_id, occurred_at)` for slide-level analytics
- `AuditLog (tenant_id, occurred_at)` BRIN/btree for time-range queries
- `Notification (tenant_id, recipient_user_id, is_read)` for unread counts

## 5. Enums

- `TenantStatus`: `ACTIVE`, `SUSPENDED`, `ARCHIVED`
- `RoleCode`: `TENANT_ADMIN`, `AUTHOR`, `ASSESSOR_MANAGER`, `LEARNER`, `TEST_ACCOUNT` (+ platform `PLATFORM_ADMIN` on `PlatformUser`)
- `LocationType`: `HOME`, `ASSIGNED`
- `ModuleVersionStatus`: `DRAFT`, `PUBLISHED`, `ARCHIVED`
- `TrainingStatus`: `NOT_STARTED`, `ONGOING`, `COMPLETED`
- `TestStatus`: `NOT_STARTED`, `ONGOING`, `PASSED`, `FAILED`
- `AssignmentSource`: `MANUAL`, `AUTO_RECURRENCE`, `AUTO_LAPSE`, `AUTO_FAILURE`
- `CertificateStatus`: `VALID`, `EXPIRING`, `EXPIRED`, `REVOKED`
- `ComplianceStatus`: `COMPLIANT`, `LAPSING`, `LAPSED`, `UNKNOWN`
- `NotificationType`: `CRITICAL`, `OPERATIONAL`, `INFO`
- `NotificationChannel`: `IN_APP` (MVP); `EMAIL`, `SMS`, `PUSH` (later, pending OR-5)
- `PlayerEventType`: `VIEW`, `START`, `COMPLETE`, `QUIZ_ANSWER`, `SEQUENCE_RESULT`, `AUDIO_PLAYED`, `RESUME`

## 6. PII & Encryption

| Field | Handling |
| --- | --- |
| `User.email_encrypted`, `User.mobile_encrypted` | Encrypted at rest (column-level); decrypted in service layer for authorized reads. **Resolves the ProDriver read-path gap.** |
| `User.password_hash` | bcrypt; NULL ⇒ pending account. |
| `Tenant`-level secrets (SSO, API) | Encrypted at rest in `IntegrationConfig` (Wave 4). |

## 7. Deletion & Retention

- **Master data:** referenced rows cannot be hard-deleted (block or reassign — BR-MD-2).
- **Modules:** never hard-deleted; status moves to `ARCHIVED`.
- **Users:** soft-delete (`deactivated_at`) to preserve assignment/audit history.
- **AuditLog:** retention policy per tenant (default 7 years; configurable — OR-8).

## 8. Carry-Forward & Migration Notes

- ProDriver `User.department_id` and `User.team_id` collapse into a single `team_id` referencing the unified `Team`. A migration step maps any department-only references to the equivalent team or backfills.
- ProDriver `Module.linked_module_id` and `ModuleType TRAINING/TEST` are dropped. A migration walks each ProDriver module and folds its linked test (if any) into a single Euclid Pro `Module` with both sections.
- ProDriver `TrainingAssignment.completion_date` / `completed_date` is normalized to `AssignmentProgress.completion_date`.
- ProDriver R2 keys remain accessible read-only; new assets follow the deterministic versioned key scheme defined in `Database_Architecture.md`.
