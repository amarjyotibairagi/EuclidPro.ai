# Development Rules — Euclid Pro

> **Purpose:** Hard rules that AI coding agents and humans MUST follow. Violations are bugs.

## Architecture Rules
1. **No UI → ORM.** UI/route code NEVER imports Drizzle schema, query builders, or the database client. All data access goes through Service → Repository.
2. **Tenant scope required.** Every tenant-scoped query includes `tenant_id`. The repository layer MUST refuse to build a query without it.
3. **No cross-tenant access without PlatformAdmin.** Cross-tenant reads/writes require explicit PlatformAdmin capability and are always audited.
4. **Service boundary respected.** Services own their tables for writes; other services read through the owning service's interface or via ReportingService for cross-domain queries.
5. **Credit-gated operations.** AI operations (fabrication, translation, narration) call `CreditService.estimateAndReserve()` before work and `commit()` or `release()` after.
6. **Events via outbox.** Long-running work and cross-module triggers go through `outbox_events`, not direct calls. Consumers are idempotent on `event_id`.
7. **Audit in the same transaction.** Security-relevant and data-changing actions write to `audit_logs` atomically with the change.

## Data Rules
8. **Published versions are immutable.** No UPDATE/DELETE on `module_versions WHERE status='PUBLISHED'` or `competency_framework_versions` (except status→ARCHIVED). Enforced in service layer + DB trigger.
9. **`completion_date` is the canonical name.** Never `completed_date`. If a migration introduces the wrong name, fail CI.
10. **Team, not Department.** The unified concept is `teams`. No `department_id` in new code.
11. **No mock data in production.** Every dashboard panel, chart, and activity feed resolves to a real query.
12. **`pass_marks ≤ total_marks`** enforced by DB check constraint and service validation.

## Security Rules
13. **No secret fallbacks.** Required secrets (`SESSION_SECRET`, `ENCRYPTION_KEY`, `*_API_KEY`) MUST fail startup if missing.
14. **Encrypted PII has a read path.** `*_encrypted` columns decrypt in the service layer for authorized callers. No ciphertext in the UI.
15. **CORS is explicit.** Per-environment origin list; never `*` in production.
16. **No secrets in source.** No `.env` values, no `API_KEYS.txt`, no credentials in `reference_only/`.
17. **Builds fail on type errors.** `typescript.ignoreBuildErrors` is `false`. Period.

## UI Rules
18. **Zero horizontal overflow.** At any viewport width (375px–1440px+), `document.body.scrollWidth ≤ window.innerWidth`. Tested in CI with Playwright.
19. **Logical CSS properties only.** `margin-inline-start`, never `margin-left`. `ps-*`/`pe-*`/`ms-*`/`me-*` in Tailwind.
20. **Touch targets.** ≥48px on phones, ≥44px on tablets, ≥36px on desktop.
21. **Body text ≥16px on mobile.** Prevents iOS auto-zoom.
22. **Design tokens only.** Never hardcode hex colors or pixel values. Use `../09-ux-design/Design_System.md` CSS variables.
23. **Tables on mobile = card-lists.** Tables on tablet = scroll inside container, never page overflow.
24. **RTL: `[dir="rtl"]` on `<html>`.** Directional icons mirrored via `transform: scaleX(-1)`.

## Content Rules
25. **Source-language-first.** Content is authored in one language. Translations are separate overlays. Source text is never overwritten by translations.
26. **One content schema.** Editor, player, mobile simulator, and fabrication pipeline all use the same typed content schema.
27. **Assessment element types map.** Quiz, sequence-sorter, split-second — no new assessment element types without updating the shared schema.
