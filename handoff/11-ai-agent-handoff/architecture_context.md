# Architecture Context — Euclid Pro

> **Purpose:** Quick reference for AI agents generating code. Full details in `../08-application-architecture/System_Architecture.md` and `../08-application-architecture/Service_Architecture.md`.

## Architecture Style
Modular monolith with explicit service boundaries, a transactional-outbox event seam, and a thin API surface.

## Request Flow
```
Client → Next.js route/server action → Middleware (auth → tenant context → access control → validation) → Service → Repository → PostgreSQL/R2
```

## Services (16 total, 118 API operations)
TenancyService · CreditService · IdentityService · MasterDataService · ComplianceEngineService · CertificateService · AuthoringService · ContentRepositoryService · AssignmentService · DeliveryService · ReportingService · NotificationService · AuditService · FabricationService · StorageService · IntegrationService (later).

Cross-cutting: TenantContextProvider · AccessControl · EncryptionService · StorageService · TranslationProvider · SpeechProvider · FabricationProvider · ImageSourceProvider · EventBus · Scheduler.

## Data Model (39 tables, 18 enums)
See `../07-data-modeling/database_schema.json` — the machine-readable source of truth. Key patterns:
- Every tenant-owned table has `tenant_id NOT NULL`.
- `ModuleVersion`: DRAFT (mutable) → PUBLISHED (immutable) → ARCHIVED.
- `CompetencyFrameworkVersion`: immutable once committed; each edit creates a new version.
- `AuditLog` + `PlayerEvent`: append-only, partitioned by month.
- `credit_transactions`: append-only ledger.
- `assignments`: partial unique index for one-active-per-user-module.
- `outbox_events`: transactional outbox for event dispatch.

## Event-Driven Flows
Domain writes → outbox row (same transaction) → worker polls → dispatches to consumers (ComplianceEngine, CertificateScheduler, NotificationDispatcher, AuditReplay, ReportingRefresh). Consumers are idempotent on `event_id`.

## Storage (R2)
Key format: `{tenant_id}/modules/{module_id}/v{version}/...`. See `../07-data-modeling/Database_Architecture.md §5`.

## Tenancy
Shared schema + `tenant_id` + optional Postgres RLS. Service layer sets tenant context per request; repository refuses queries without it. Platform Admin bypasses RLS via separate DB role.
