# Database Architecture — Euclid Pro

> **Phase:** 7 — Data Modeling (architectural decisions)
> **Companions:** `ERD.md` (entities & relationships), `database_schema.json` (machine-readable).
> **Stack assumption:** PostgreSQL via Drizzle ORM. The decisions below are stack-portable.

---

## 1. Tenancy Strategy

### Decision
**Shared schema, mandatory `tenant_id`, enforced at the service layer with optional row-level security at the DB.**

### Alternatives considered
| Strategy | Pros | Cons | Verdict |
| --- | --- | --- | --- |
| **Shared schema + tenant key** (chosen) | Cheapest ops; easiest cross-tenant analytics; works on PostgreSQL/Drizzle | Discipline required to never miss `tenant_id`; one DB blast radius | ✅ Default |
| Schema-per-tenant | Stronger isolation; per-tenant migrations possible | Migration tooling complexity; many schemas to manage; cross-tenant analytics harder | Reserved for high-isolation tenants if needed |
| Database-per-tenant | Strongest isolation; per-region routing | Heaviest ops; expensive at scale; complex shared services | Reserved for enterprise/residency contracts |

### Enforcement
1. **Service layer** sets a tenant context per request from identity; every repository call requires and applies `tenant_id`.
2. **DB constraints**: `tenant_id NOT NULL` on every tenant-owned table; all natural keys scoped by tenant; FKs across tenant-owned tables required to share `tenant_id` (composite FKs where practical).
3. **Optional PostgreSQL Row-Level Security (RLS)** as defense-in-depth: a `current_setting('app.tenant_id')` policy on every tenant table. RLS is set per session by the service layer.
4. **Platform Administrator** bypasses RLS through a separate role/connection; cross-tenant queries are explicit and audited (`AC-4`).

### Residency (open, OR-8 default)
Single primary region, with per-tenant region as a future configuration. The data model does not block per-tenant regional routing later; only the deployment topology changes.

## 2. Schema Conventions

- **ID strategy:** `cuid` (or `uuid v7`) primary keys. Avoid auto-increment for tenant-owned tables to make sharding/migration safer.
- **Naming:** `snake_case` columns; singular table names in the JSON schema, mapped to plural in the DB layer if desired.
- **Timestamps:** `created_at`, `updated_at`, soft-delete `deactivated_at` where applicable. `timestamptz`, UTC.
- **Booleans/enums:** explicit Postgres enums or check-constrained text. Use the enum names from `ERD.md §5`.
- **JSON:** `jsonb` for `ModuleVersion.content`, `AuditLog.before/after`, `PlayerEvent.payload`. Validated against a typed schema in the service layer.
- **Encryption-at-column:** `*_encrypted` suffix; encryption/decryption is a service-layer concern, key material outside the DB.
- **No fallback secrets, no mock data, no `ignoreBuildErrors`.** Cross-cutting reminders from Phase 1 §12.

## 3. Multi-Tenant Indexing & Partitioning

- Most secondary indexes lead with `tenant_id` (`(tenant_id, ...)`).
- Hot append-only tables (`PlayerEvent`, `AuditLog`, `Notification`) are candidates for **range partitioning by month** on `occurred_at`/`created_at` for retention pruning and BRIN indexes.
- `Certificate (tenant_id, status, valid_until)` index supports the expiry sweep job.
- `Assignment` partial unique index for the "one active per user+module" rule.

## 4. Versioning Strategies

### 4.1 Module versioning (M6/M7)
- `Module` is the stable identity; learners and analytics reference `ModuleVersion` for the snapshot they took.
- Workflow: **DRAFT** (mutable) → **PUBLISHED** (immutable; new edits create a new DRAFT) → **ARCHIVED**.
- `Module.current_published_version_id` points at the live version; assignments snapshot the version at creation.
- Immutability enforced by a service-layer guard + a Postgres trigger preventing UPDATE/DELETE on `status = PUBLISHED` rows (except status → `ARCHIVED`).

### 4.2 Compliance configuration versioning (M4)
- `CompetencyFramework` per tenant; each edit creates a new `CompetencyFrameworkVersion`.
- Issued `Certificate`s record the version under which they were granted, so historical compliance decisions remain explainable even after the rules change.
- The active engine evaluates against `active_version_id`; archived versions remain for audit.

## 5. Object Storage Layout (R2 / S3-compatible)

Deterministic, versioned keys; one base bucket per environment; tenant prefix as the first path element.

```
{tenant_id}/modules/{module_id}/v{version}/content.json
{tenant_id}/modules/{module_id}/v{version}/media/{slide_index}/{element_id}.{ext}
{tenant_id}/modules/{module_id}/v{version}/audio/{language}/{slide_index}_{element_id}.mp3
{tenant_id}/modules/{module_id}/v{version}/translations/{language}.json
{tenant_id}/imports/users/{yyyymmdd}-{import_id}.csv
{tenant_id}/exports/reports/{report_id}.{ext}
ops/backups/{env}/{yyyy-mm-dd}.sql.gz
```

- All keys derive from DB IDs and version numbers — no guessable timestamps in critical paths.
- `ARCHIVED` versions remain readable; `PUBLISHED` overwrites are forbidden.
- CORS narrowed to known origins per environment.
- Resolves: ProDriver's mixed legacy/current key formats and broad `*` CORS.

## 6. Event-Driven Boundaries (no double-write)

Several flows are event-driven (see `../06-information-architecture/Module_Relationships.md §4`). To avoid inconsistent state:

- Domain modules publish events on transactional commit (transactional outbox table in MVP; message bus later).
- Consumers (Compliance engine M4, Certificate scheduler M5, Reporting M10, Notification dispatcher M11, Audit M12) read from the outbox.
- This keeps the write path simple, lets M5/M11 backfill via replay, and isolates M10/M12 from the write path.

## 7. Audit & Append-Only

- `AuditLog` is INSERT-only (revoke UPDATE/DELETE at DB role level).
- Writes happen in the same transaction as the action (or via outbox for async paths) — never best-effort.
- Captures actor (`User` or `PlatformUser`), tenant, action verb, target type+id, before/after JSON for diffable changes, free-form metadata, IP/user-agent, timestamp.
- Cross-tenant `PlatformUser` actions and impersonation events are tagged explicitly.

## 8. Migrations From ProDriver

| Concern | Resolution at migration |
| --- | --- |
| `User.department_id` + `team_id` | Collapse into single `team_id` referencing unified `Team`. Map orphan departments to closest team. |
| `Module.linked_module_id` + `ModuleType` | Fold each linked TEST module into its TRAINING parent as the same Module's assessment section; drop the linked relationship. |
| `'TE'` stray type value | Drop on migration. |
| `completion_date` / `completed_date` mismatch | Normalize to `completion_date`. |
| `mongoId` naming | Drop; use canonical `id`. |
| `is_test_account` users | Migrate to `Role TEST_ACCOUNT` grant. |
| Legacy R2 keys | Read-only for historical assets; new content lands under §5 scheme. |
| Encrypted email/mobile without read path | New service decrypts on authorized reads (NFR-SEC-2). |

## 9. Backups, DR, Performance

- **Backups:** daily logical (`pg_dump`) for app DB + WAL archiving for PITR; per-tenant backup *exports* via the integration layer when required (Wave 4).
- **DR:** cross-region replica (when residency permits); restore drills quarterly.
- **Performance:** transactional reads target P95 < 300 ms at MVP scale; matrix and report queries served from materialized views or pre-aggregated tables when needed.
- **Scale targets (OR-8, default):** design comfortably for tens of tenants and hundreds of thousands of users in aggregate; revisit if a single tenant exceeds 100k users (consider read replicas, partitioning).

## 10. Open Items (close before code-gen lockdown)

- **OR-8 NFRs** — residency commitments and audit-retention defaults (currently set as: single-region, 7-year audit). Will affect partitioning & DR.
- **OR-5 notification channels** — `NotificationChannel` enum is forward-compatible; channel adapters land in Wave 4.
- **Per-tenant role customization** — base five roles in MVP; tenant-defined custom roles can be added later without schema change (already an `n:n` model).
