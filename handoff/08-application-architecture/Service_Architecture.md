# Service Architecture — Euclid Pro

> **Phase:** 8 — Application Architecture
> **Purpose:** Define the logical services that sit between the API layer and the data layer, their responsibilities, contracts, and the events they publish/consume.
> **Companions:** `System_Architecture.md`, `api_catalog.json`, `Integration_Specification.md`. Cross-references the Phase 7 schema and modules M1–M13.

---

## 1. Service Inventory

### Core domain services
| Service | Module(s) | Owns | Reads |
| --- | --- | --- | --- |
| `TenancyService` | M1 | `tenants`, `tenant_settings` | — |
| `CreditService` | M1 | `credit_balances`, `credit_transactions` | `credit_pricing` (platform) |
| `IdentityService` | M2 | `users`, `platform_users`, `roles`, `user_roles`, `impersonation_sessions` | `tenants`, `teams`, `designations`, `locations` |
| `MasterDataService` | M3 | `teams`, `designations`, `locations` | `users` (for referential safety) |
| `ComplianceEngineService` | M4 | `competency_frameworks`, `competency_framework_versions`, `competencies`, `competency_levels`, `certification_rules`, `competency_mappings`, `compliance_states` | `users`, `assignment_progress`, `certificates` |
| `CertificateService` | M5 | `certificates`, `certificate_reminders` | `competency_framework_versions`, `certification_rules` |
| `AuthoringService` | M6 | `module_versions` (DRAFT), `translations`, `module_assets` (during authoring) | `modules` |
| `ContentRepositoryService` | M7 | `modules`, published `module_versions`, `module_assets` (published) | — |
| `AssignmentService` | M8 | `assignments` | `users`, `modules`, `module_versions`, `compliance_states` |
| `DeliveryService` | M9 | `assignment_progress`, `player_events` | `assignments`, `module_versions`, `module_assets` |
| `ReportingService` | M10 | (read-mostly; materialized views) | aggregations across most tables |
| `NotificationService` | M11 | `notifications`, `notification_deliveries` | `users`, `roles` |
| `AuditService` | M12 | `audit_logs` (insert-only) | reads via own queries |
| `FabricationService` | M6 | `fabrication_requests`, `fabrication_stages` | `template_catalog`, `animation_library`, `modules`, `competency_frameworks` |
| `IntegrationService` *(later)* | M13 | `integration_configs`, `api_keys` | — |

### Cross-cutting (infrastructure) services
| Service | Purpose |
| --- | --- |
| `TenantContextProvider` | Resolves tenant from identity per request; exposed to all services. |
| `AccessControl` | Capability checks per role; uniform across surfaces. |
| `EncryptionService` | Column-level encrypt/decrypt for PII; refuses to start without keys. |
| `StorageService` | R2/S3 client with deterministic versioned key construction. |
| `TranslationProvider` | Wraps OpenAI; prompt/version pinned. |
| `SpeechProvider` | Wraps Azure Speech; voice mapping by language. |
| `FabricationProvider` | Wraps the configurable AI model for content fabrication (curriculum + slide generation + QC review). Provider-agnostic via OpenAI-compatible API. |
| `ImageSourceProvider` | Wraps stock image API (Unsplash/Pexels/tenant DAM) for fabrication Stage 4 asset sourcing. |
| `EventBus` | Outbox publish + worker dispatch + retry/DLQ. |
| `Scheduler` | Cron triggers (cert sweep, retention pruning, recurring assignment). |

## 2. Service Boundaries (rules)

1. **Each service owns its tables for writes.** Other services only read through the owning service's interface for non-trivial operations.
2. **No service imports the ORM client directly outside its own repository file.** API/route code never imports the ORM.
3. **Tenant scope is always passed explicitly** to service operations — never resolved by accident from globals.
4. **Long-running work goes through the event bus** (translations, audio generation, exports, compliance evaluation, reminders) — never inline in a request.
5. **The audit log is written in the same transaction as the action** (or via outbox for async paths) — never best-effort.
6. **Credit-gated operations** (fabrication, translation, narration) must call `CreditService.estimateAndReserve()` before starting work. Credits are reserved (soft hold) on start and committed (deducted) on completion. On failure, the reservation is released. The trainer sees the estimated cost *before* confirming any AI operation.
7. **Read paths for cross-service queries** are served by `ReportingService`, which composes views over multiple tables; domain services don't expose ad-hoc cross-domain queries.

## 3. Service Contracts (selected operations)

> Full operation catalog is in `api_catalog.json`. Selected here are the contract-defining ones.

### 3.1 TenancyService
- `createTenant({ name, slug, defaultLocale, languagesEnabled, branding? })`
- `setTenantStatus({ tenantId, status })`
- `updateTenantSetting({ tenantId, key, value })`

### 3.2 IdentityService
- `authenticate({ employeeId, password, scope: "tenant" | "platform" })` → session
- `logout({ sessionId })`
- `registerLearner({ tenantId, ... })`
- `inviteUser({ tenantId, employeeId, name, roles })`
- `grantRole({ tenantId, userId, roleCode })` / `revokeRole(...)`
- `startImpersonation({ tenantId, actor, targetUserId, reason })` / `endImpersonation(...)`

### 3.3 MasterDataService
- `createTeam`, `updateTeam`, `archiveTeam` (block when referenced)
- equivalents for designations and locations

### 3.4 ComplianceEngineService *(differentiator)*
- `provisionFramework({ tenantId, byPlatformUserId, baseline })` — onboarding only; creates V1.
- `proposeFrameworkEdit({ tenantId, byUserOrPlatformAdmin, changes })` — returns a draft change set.
- `commitFrameworkVersion({ tenantId, draftId })` — creates a new immutable version and switches `active_version_id`.
- `evaluateUser({ tenantId, userId })` — recomputes `compliance_states` for the user against the active version.
- `evaluateTenant({ tenantId })` — batch (worker).
- `getMatrix({ tenantId, scope })` — reads `compliance_states` joined with master data.

**Publishes events:**
- `compliance.framework.published(version_id)`
- `compliance.state.changed(user_id, competency_id, from, to)`
- `compliance.lapse.detected(user_id, competency_id)`

**Consumes events:**
- `assignment.completed` → reevaluate involved competencies.
- `certificate.expired` → mark lapsed; trigger auto re-assignment.

### 3.5 CertificateService
- `issue({ tenantId, userId, ruleId, assignmentId?, frameworkVersionId, validityDays })`
- `revoke({ certificateId, reason })`
- `scheduleReminders({ certificateId, preExpiryDays[] })`
- Worker: `expirySweep()` — runs daily; marks `EXPIRING`/`EXPIRED`, fires events.

**Publishes:** `certificate.issued`, `certificate.expiring`, `certificate.expired`.
**Consumes:** `assignment.passed` → evaluate issuance per applicable rules.

### 3.6 AuthoringService
- `createDraft({ tenantId, moduleId? }) → ModuleVersion(DRAFT)`
- `updateDraftContent({ moduleVersionId, contentPatch })`
- `addAsset / removeAsset / replaceAsset`
- `generateTranslations({ moduleVersionId, languages[] })` — enqueues TranslationProvider jobs.
- `generateNarration({ moduleVersionId, languages[] })` — enqueues SpeechProvider jobs.
- `publishDraft({ moduleVersionId, currentPassword })` — verifies password (`BR-MOD-5`), runs readiness check, atomically transitions to PUBLISHED, sets `Module.current_published_version_id`, publishes event.

**Publishes:** `module.published(module_id, version_id)`.

### 3.7 ContentRepositoryService
- `listModules({ tenantId, filters })`
- `getModule({ tenantId, moduleId })`
- `getPublishedVersion({ tenantId, moduleId })` → for assignment snapshot
- `getRuntimeContent({ tenantId, moduleVersionId })` → for player

### 3.8 AssignmentService
- `createAssignments({ tenantId, userIds[], moduleIds[], dueDate? , source })` — duplicate-safe (partial unique).
- `cancelAssignment`, `getAssignmentDetail`, `listAssignments`
- `autoAssign({ event })` — internal entrypoint from `compliance.lapse.detected` / `certificate.expired` / failure-threshold events.

**Publishes:** `assignment.created`.
**Consumes:** `compliance.lapse.detected`, `certificate.expired`, `delivery.failure.threshold_crossed`.

### 3.9 DeliveryService
- `recordPlayerEvent({ assignmentId, event })` — append to `player_events`.
- `completeTraining({ assignmentId })` — sets status, emits event.
- `submitAssessment({ assignmentId, answers })` — computes score, transitions test status, on FAIL resets training (`BR-LC-5`).

**Publishes:** `assignment.training.completed`, `assignment.passed`, `assignment.failed`, `delivery.failure.threshold_crossed`.

### 3.10 ReportingService
- `getAdminDashboard({ tenantId, filters })`
- `getReportSummary({ tenantId, dateRange, filters })`
- `getDrillDown({ tenantId, segment, params })` — every chart segment must resolve here (fixes documented gap).
- `getMatrix({ tenantId, scope })` — delegates to `ComplianceEngineService.getMatrix`.
- `exportCSV({ tenantId, kind, filters })`, `exportPDF({ tenantId, reportId, filters })` — both go through workers (no browser-side PDF).

### 3.11 NotificationService
- `notifyUser({ tenantId, userId, type, title, message, link?, metadata? })`
- `notifyRole({ tenantId, roleCode, ... })`
- `notifyBroadcast({ tenantId, ... })`
- `markRead({ notificationId })`
- Worker: dispatches by channel (`IN_APP` MVP; `EMAIL`/`SMS`/`PUSH` later).

### 3.12 AuditService
- `record({ tenantId?, actor, action, target, before, after, metadata })` — call from within the writing transaction or via outbox.
- `query({ tenantId, filters })` — paginated.

## 4. Event Catalog

| Event | Producer | Consumers |
| --- | --- | --- |
| `tenant.created` | TenancyService | NotificationService, AuditService |
| `tenant.config.compliance.published` | ComplianceEngineService | NotificationService, AuditService |
| `compliance.state.changed` | ComplianceEngineService | ReportingService (matrix refresh), AuditService |
| `compliance.lapse.detected` | ComplianceEngineService | AssignmentService (auto re-assign), NotificationService |
| `module.published` | AuthoringService | NotificationService (learner broadcast), AuditService |
| `assignment.created` | AssignmentService | NotificationService (notify learner), AuditService |
| `assignment.training.completed` | DeliveryService | ComplianceEngineService (reevaluate), AuditService |
| `assignment.passed` | DeliveryService | CertificateService (eval issuance), ComplianceEngineService, NotificationService, AuditService |
| `assignment.failed` | DeliveryService | DeliveryService (training reset), NotificationService |
| `delivery.failure.threshold_crossed` | DeliveryService | AssignmentService, NotificationService (admin alert) |
| `certificate.issued` | CertificateService | ReportingService, NotificationService, AuditService |
| `certificate.expiring` | CertificateService | NotificationService (pre-expiry reminders) |
| `certificate.expired` | CertificateService | ComplianceEngineService, AssignmentService (auto re-assign), NotificationService |
| `audit.recorded` | AuditService | (none; for replay/observability) |
| `fabrication.curriculum.generated` | FabricationService | NotificationService (notify author for G1 review) |
| `fabrication.curriculum.approved` | FabricationService | FabricationService (triggers Stage 3 parallel content generation) |
| `fabrication.content.generated` | FabricationService | NotificationService (notify author for G2 review) |
| `fabrication.content.approved` | FabricationService | FabricationService (triggers Stage 4 + 5) |
| `fabrication.draft.ready` | FabricationService | NotificationService (notify author that editing can begin) |

All events carry `event_id` (idempotency), `tenant_id`, `occurred_at`, and a typed payload. Consumers must be idempotent on `event_id`.

## 5. Internal API Style

- **Transport:** Next.js server actions or route handlers in MVP, behind a versioned `/api/v1/*` namespace for future stability.
- **Format:** JSON in/out; strict input/output schemas (validated by Zod/equivalent) per operation in `api_catalog.json`.
- **Errors:** typed problem-detail envelope (`type`, `title`, `status`, `detail`, `instance`, `tenantId`). No leaking internals.
- **Idempotency:** mutating ops accept `Idempotency-Key` header; the service layer dedupes.
- **Pagination:** cursor-based, max page size enforced.

## 6. Public API & SDK (later, M13)

When opened to tenants:
- OAuth2 client-credentials or PAT-style API keys (`api_keys` table).
- Scopes mirror role capabilities (`assignments:write`, `reports:read`, `users:write`, …).
- Strict rate limits per tenant; signed webhooks for events tenants subscribe to.

## 7. Migration From ProDriver

| ProDriver server action | Euclid Pro service |
| --- | --- |
| `auth.ts` | `IdentityService` (single helper) |
| `getDriverTrainings`, `driver-training.ts` | `DeliveryService` |
| `getAdminStats`, `reports.ts`, `csv-export.ts` | `ReportingService` (server-side PDF in worker) |
| `getUsers`, `user-management.ts`, `user-import.ts` | `IdentityService` |
| `modules.ts`, `module-editor.ts` | `AuthoringService` + `ContentRepositoryService` |
| `assignments.ts` | `AssignmentService` |
| `master-data.ts` | `MasterDataService` |
| `notifications.ts` | `NotificationService` |
| `audit.ts` | `AuditService` |
| `api/storage/sign`, `api/modules/export` | `StorageService`, `ContentRepositoryService.exportModule` |
| *(new)* AI content generation pipeline | `FabricationService` + `FabricationProvider` + `ImageSourceProvider` |

ProDriver's UI-to-action coupling is replaced by API contracts; the same UI pages call `/api/v1/*` (or a typed RPC binding), keeping iteration speed without re-importing ORM into UI.
