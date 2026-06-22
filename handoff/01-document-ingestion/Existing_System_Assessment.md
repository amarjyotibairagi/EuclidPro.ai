# Existing System Assessment — ProDriver v2 (Euclid Pro Baseline)

> **Phase:** 1 — Document Ingestion
> **Status:** Complete and approved; downstream phase documents are now available.
> **Source of truth:** Reverse‑engineering handoff docs uploaded for this project — `plan.md`, `Stack.md`, `Connections.md`, `Backend.md`, `Frontend.md`, `Libraries.md`.
> **Rule applied:** Documented behavior is authoritative. Nothing below is assumed where documentation exists. Where the uploads are silent, the item is recorded in §13 *Documentation Gaps* rather than guessed.

---

## 1. Document Scope and Sources

This assessment consolidates the six evidence-based handoff documents that describe the *current, live* ProDriver v2 codebase. The reverse-engineering pass was explicitly documentation-only — no source, schema, or runtime behavior was modified, and secret values were not exposed (`plan.md`, `Connections.md`).

| Source file | What it authoritatively covers |
| --- | --- |
| `plan.md` | Scope of the reverse-engineering effort; deliverable list; a 2026-06-05 revision pass reconciling naming changes. |
| `Stack.md` | Framework, rendering model, build tooling, styling, auth stack, data layer, external services, structural map. |
| `Connections.md` | Runtime topology; frontend↔backend wiring; DB/storage/AI/speech connections; auth/session flow; notification/report/asset connections; connection risks. |
| `Backend.md` | Prisma data model; server actions; API routes; auth/session behavior; uploads; reporting; audit; assignments; scripts; env vars; backend risks. |
| `Frontend.md` | Route-by-route and component-by-component inventory of user and admin experiences, including the module authoring tool. |
| `Libraries.md` | Installed dependencies grouped by purpose, with observed vs. merely-installed usage. |

Two reconciliations from `plan.md`'s 2026-06-05 revision are already folded in below: the assignment filter rename (`departmentIds` → `teamIds`, plus a new `designationIds`) and the addition of `designationStats` to report output.

---

## 2. System Identity and Purpose

ProDriver v2 (rebranding target: **Euclid Pro**) is a **web-first, full-stack LMS for HSSE and driver/fleet safety training**, built for a transport operator context (branding and assets reference "Mowasalat", an "HSSE Department", and a Qatar WhatsApp support number) (`Frontend.md`). Its function is to author multilingual training/assessment modules, assign them to a workforce, deliver them through a mobile-style player, and track completion, scores, and compliance for administrators.

Core delivered capability today:

- Author training and assessment content as slide-based modules with rich interactive element types.
- Auto-generate translations (OpenAI) and audio narration (Azure Speech) across 17 languages.
- Assign modules to users individually or in bulk, with due dates.
- Deliver modules through a gated, audio-narrated player with a pass/fail assessment flow.
- Track per-user progress, scores, and completion; surface KPIs, charts, and exports for admins.
- Maintain an audit log and a notification system.

It is effectively a **single-tenant monolith** with a two-role model (BASIC, ADMIN). There is no multi-organization/tenant boundary, no granular RBAC, and no public REST API surface beyond two utility routes.

---

## 3. Current Architecture

### 3.1 Runtime topology (`Connections.md`, `Stack.md`)

```
Browser
  → Next.js App Router pages/layouts
  → Client components
  → Server Actions (app/actions/*)
  → Prisma client (lib/prisma.ts)
  → PostgreSQL

Browser uploads → /api/storage/sign → Cloudflare R2 presigned PUT → public R2 URL stored in module content
Module editor   → module-editor server actions → PostgreSQL + R2 (content.json, media, audio, translations) → OpenAI (translations) + Azure Speech (audio)
Training player → module content (PostgreSQL) + media/audio (R2) → server actions update TrainingAssignment progress/results
```

### 3.2 Application framework and rendering

- **Next.js 16.0.10**, App Router, **React 19.2.0**, TypeScript (`Stack.md`, `Libraries.md`).
- Rendering model: server pages load initial authenticated data, client components handle most interaction, server actions are imported directly into client components for both mutations and fetches. Several dashboard routes are `force-dynamic` (`Stack.md`).

### 3.3 Backend style — "server-action-first"

The backend is implemented primarily as **Next.js server actions** under `app/actions/*`, not as a REST/controller layer. Only **two** explicit HTTP route handlers exist: `POST /api/storage/sign` and `GET /api/modules/export` (`Stack.md`, `Backend.md`, `Connections.md`).

Documented consequences (`Stack.md`):

- *Benefit:* simple local full-stack development; logic stays close to pages.
- *Cost:* business logic is spread across many action files; client components know too much about backend functions; contracts are hard to version for a rewrite; auth/encryption/upload logic is duplicated.

### 3.4 Structural map (`Stack.md`)

```
app/(user)/   language gateway, login/signup, dashboard, player
app/admin/    admin routes + module provision (authoring) editor
app/actions/  server actions (main backend logic)
app/api/      two HTTP route handlers
components/admin-dashboard, components/user-dashboard, components/ui (shadcn/Radix)
lib/          prisma, jwt, security, encryption, r2, openai, languages, animation-utils, OpenAI_* prompts
prisma/       schema.prisma, seed.ts
scripts/      backup-db, setup-cors, verify-keys, test-translation-pipeline, debug scripts
reference_only/  legacy trees (NOT active runtime)
```

### 3.5 Build and configuration posture (`Stack.md`)

- `next.config.mjs`: `typescript.ignoreBuildErrors = true` (production builds pass with TS errors) and `images.unoptimized = true`.
- `tsconfig.json`: strict mode on, bundler resolution, `@/* → ./*`.
- `components.json` (shadcn) points its Tailwind path at `app/globals.css`, but the active CSS files are `app/user-globals.css` and `app/admin-globals.css` — the shadcn config path is **stale**.

---

## 4. Current Modules (Functional Areas)

The system decomposes into the following functional areas, evidenced by routes, server actions, and components.

### 4.1 User-facing (`Frontend.md`)

| Area | Route | Purpose |
| --- | --- | --- |
| Language gateway | `/` | Select UI language (17 options), continue to login. |
| Login / Signup | `/login` | Employee-ID login; self-registration with org/master-data fields. |
| Training dashboard | `/dashboard` | Pending vs. Completed assignment tabs, module cards. |
| Training/Test player | `/play/[moduleId]` | Gated, audio-narrated slide player for training and assessment modes. |

### 4.2 Admin-facing (`Frontend.md`, `Backend.md`)

| Area | Route | Purpose |
| --- | --- | --- |
| Command dashboard | `/admin` | KPI cards, training/incident charts, risk radar, recent activity. |
| User management | `/admin/users` | Active/Pending users, CSV import wizard, add user, reset password, training records. |
| Module repository | `/admin/modules` | Module list + per-module allocation analytics. |
| Module authoring | `/admin/modules/provision` | Full slide-based module maker (the "training generator"). |
| Assignments | `/admin/assignments` | Assignment overview + new/bulk assignment with filters and due dates. |
| Reports | `/admin/reports` | Training analytics, charts, drill-downs, PDF export. |
| Audit logs | `/admin/audit` | Paginated, filterable audit trail. |
| Master data | `/admin/master-data` | Teams, designations, depots (HOME), work-zones (ASSIGNED). |

### 4.3 Module authoring sub-system (the most complex area) (`Frontend.md`, `Backend.md`, `Stack.md`)

The module maker combines client editor state, server-action persistence, a `Module.content` JSON in PostgreSQL, an R2 `content.json` snapshot, R2 media uploads, OpenAI translations, Azure-generated audio, and a mobile simulator preview. Supported content element types: `text`, `image` (incl. `icon:` pseudo-source), `video`, `quiz`, `image-slider`, `sequence-sorter`, `split-second`. Content is organized into `training`, `assessment`, and `translations` sections.

---

## 5. Current User Roles and Permissions

### 5.1 Roles (`Backend.md`, `Stack.md`)

Only two roles exist via the `Role` enum: **BASIC** and **ADMIN**. There is no finer-grained permission system documented (no author/reviewer/manager/auditor split).

### 5.2 Permission enforcement (`Connections.md`, `Backend.md`)

- `middleware.ts` protects `/admin` routes only: missing/invalid `session_token` → `/login`; non-admin role → `/dashboard`. API/static paths are excluded.
- **User routes (`/dashboard`, `/play`) are NOT middleware-protected**; they rely on per-page session checks. This is flagged as a consistency risk.

### 5.3 Impersonation / shadow accounts (`Connections.md`, `Backend.md`)

Admins can create "shadow accounts" — `User` rows with `is_test_account = true`, `linked_parent_id = admin.id`, and generated IDs like `TST-{adminEmployeeId}-NN`. Switching in rewrites `session_token` to a 1-hour BASIC session carrying original admin metadata; `exitImpersonation` restores the admin token.

### 5.4 Effective permission matrix (derived, documentation-grounded)

| Capability | BASIC | ADMIN |
| --- | --- | --- |
| Self-register / login | ✓ | ✓ |
| View own dashboard & assignments | ✓ | ✓ (via own account) |
| Take training/assessment | ✓ | ✓ |
| Edit own profile / change password | ✓ | ✓ |
| Manage users, import CSV, reset passwords | — | ✓ |
| Author/publish modules | — | ✓ |
| Create/manage assignments | — | ✓ |
| View reports / audit / master data | — | ✓ |
| Impersonate via shadow account | — | ✓ |

---

## 6. Current Workflows

### 6.1 User journeys (`Frontend.md`, `Backend.md`)

**Onboarding / login**
1. Land on `/`, choose language → `/login?lang={code}`.
2. Either log in (employee ID + password) or self-register (employee ID, Qatar ID, company, designation, team, depot, assigned area, contact, password with strength rules). Signup encrypts email/mobile and signs the user in immediately.
3. Redirect: ADMIN → `/admin`; BASIC → `/dashboard`.

**Taking a module**
1. Dashboard shows Pending vs. Completed tabs. Module cards expose **Training** and **Test** buttons; **Test is gated until training is COMPLETED**.
2. Player loads `content.training.slides` or `content.assessment.slides` by mode; renders narrated, animated slides.
3. **Advance gate:** a slide may advance only after audio ends/fails *and* animations finish *and* (training mode OR all quizzes answered) *and* all sequence-sorter orders correct.
4. Completion: training → `completeTrainingAction` sets `COMPLETED` + completion date. Test → score computed, `completeTestAction` sets PASSED/FAILED + marks. **On failure, training is reset** (`training_status = NOT_STARTED`, completion date cleared), and crossing a failure threshold raises an ADMIN critical notification.

### 6.2 Admin journeys (`Backend.md`, `Frontend.md`)

**Authoring → publish**
1. Open `/admin/modules/provision`, create/load a module, edit slides per mode (training/assessment), add elements, set assessment total/pass marks.
2. Generate translations (OpenAI) and per-element audio (Azure) across languages.
3. **Publish requires current-password verification** (`verifyCurrentPassword`); publish checks slides/translations/audio, allows publish with warnings, and creates a BASIC "new training module" notification.

**Assigning**
1. Filter the workforce (search, team, designation, depot, assigned location), select users, choose modules, set optional due date (presets +7/+14/+30 days).
2. `createAssignments` uses `createMany` with `skipDuplicates`, revalidates paths, and creates direct BASIC notifications per user.

**User management**
- Add user (default password `Welcome@123`), reset password (pattern-based fallback), CSV import wizard (Upload → Mapping → Preview → Processing → Complete) creating **pending** accounts (`password_hash = null`).

**Reporting / audit / master data** — see §9, §10.

---

## 7. Current Data Model

### 7.1 Core entities (`Backend.md`, `Stack.md`)

- **User** (`users`): cuid PK; `employee_id` (unique login); nullable `password_hash` (null ⇒ pending); `role`; profile fields; `preferred_language`; `is_test_account`; `linked_parent_id` (self-relation for shadow accounts); FKs to `department_id`, `team_id`, `designation_id`, `home_location_id`, `assigned_location_id`; relations to assignments received/given, notifications, audit logs. *Legacy artifact:* the DB id is sometimes referred to as `mongoId`.
- **Module** (`modules`): autoincrement int PK; `title`, unique `slug`, `content` JSON, `is_published`, `description`, required `file_source`, `thumbnail_url`, `total_marks`, `pass_marks`, `duration_minutes`, `is_active`, `type` (TRAINING/TEST), self-relation `linked_module_id`. Content lives in DB *and* as an R2 `content.json` snapshot.
- **TrainingAssignment** (`training_assignments`): cuid PK; `user_id`, `module_id`, `assigned_by_id`, `assigned_date`, `due_date`, `training_status`, `test_status`, `current_slide`, `marks_obtained`, `completion_date`, `certificate_id`, `updatedAt`. **Unique `[user_id, module_id]`**; cascade delete. Central progress record.
- **Master data:** **Team** (`teams`), **Department** (`departments`), **Designation** (`designations`), **Location** (`locations`, typed HOME/ASSIGNED).
- **AuditLog** (`audit_logs`): `action`, `actor_id`, `target_id`, `metadata` JSON, `timestamp`.
- **Notification** (`notifications`): `type` (CRITICAL/OPERATIONAL/INFO), `title`, `message`, `isRead`, optional `userId`, optional `targetRole`, `link`, `metadata`, `createdAt`.

### 7.2 Enums (`Stack.md`, `Backend.md`)

`Role` {BASIC, ADMIN}; `TrainingStatus` {NOT_STARTED, ONGOING, COMPLETED}; `TestStatus` {NOT_STARTED, ONGOING, PASSED, FAILED}; `LocationType` {HOME, ASSIGNED}; `ModuleType` {TRAINING, TEST}.

### 7.3 Notable modeling tensions (`Backend.md`)

- **User carries both `department_id` and `team_id`**, and code "sometimes labels departments as teams" in UI/filters; analytics often use `department`.
- **Module overloads structure:** DB has `ModuleType` and a linked-module mechanism, yet the editor stores *both* training and assessment inside one `content` object — two parallel ways to express the same training/test pairing.
- `ModuleData.type` includes a `'TE'` value, likely a typo/legacy artifact (`Frontend.md`).

---

## 8. Current Integrations and External Services

| Service | Role | Client / SDK | Env vars |
| --- | --- | --- | --- |
| **PostgreSQL** | Primary datastore | Prisma 6.19.2 (`lib/prisma.ts`, generated client at `generated/prisma-client`) | `DATABASE_URL`, `DIRECT_URL` |
| **Cloudflare R2** | Object storage (module content snapshots, media, audio, translation files, CSV imports, DB backups) | `@aws-sdk/client-s3`, `s3-request-presigner` (`lib/r2.ts`) | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_DOMAIN`, `R2_API_TOKEN`, `R2_ENDPOINT` |
| **OpenAI** | Module + UI translation generation | `openai` (`lib/openai.ts`); prompts in `lib/OpenAI_*.ts` | `OPENAI_API_KEY`, `OPENAI_MODEL` (fallback `codex-5.3`) |
| **Azure Speech** | Text-to-speech narration | `microsoft-cognitiveservices-speech-sdk` | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` |
| **Auth** | Sessions | `jose` (HS256 JWT, 7-day), `bcryptjs` | `SESSION_SECRET`, `AES_SECRET` |

Languages supported across translation/audio (17): English, Arabic, Hindi, Urdu, Bengali, Filipino/Tagalog, Nepali, Malayalam, Tamil, Telugu, Kannada, Odia, Sinhala, Pashto, Romanian, Chinese, Swahili. RTL: Arabic, Urdu, Pashto (`Backend.md`, `Frontend.md`, `Connections.md`).

R2 key conventions today mix current and legacy formats, e.g. `<moduleId>/content.json`, `<moduleId>/<training|test>/image/<file>`, `<moduleId>/<mode>/audio/<slideIdx>_<elementId>_<LANG>.mp3`, legacy `*_Tmp_EN.js` / `Languages.js`, `imports/users/...`, `DB_Backup/<date>.sql.gz` (`Connections.md`).

---

## 9. Current Reporting and Analytics

### 9.1 Admin dashboard (`Backend.md`, `Frontend.md`)

`getAdminStats(companyFilter)` returns user/assignment/module counts, completion rate, pending assessments, training/test status distributions, monthly trend, and risk-radar data. **Recent-activity feed is currently hardcoded mock data.** Company filter distinguishes Internal (Mowasalat) / Contractors / All.

### 9.2 Reports module (`Backend.md`, `Frontend.md`)

`getReportStats(dateRange, depotId, teamId, designationId)` returns a summary (total workforce, active components, average score, global pass rate) plus training-status, test-status, per-module, per-depot, per-team, and **per-designation** stats. Drill-down (`getDrillDownData`) supports `training_status`, `test_status`, `inactive_users`. Charts: training/test pies, depot/team/designation/module bars. PDF export is **browser-side** via `html-to-image` + `jspdf`.

### 9.3 Exports (`Backend.md`)

CSV server actions: `exportUsersCSV`, `exportModulesCSV`, `exportAssignmentsCSV`, `exportAuditLogsCSV` — returned as strings, downloaded client-side as Blobs. *Known defect:* module month sorting returns `0`, so months are not actually sorted.

### 9.4 Reporting gaps to carry forward

- Frontend charts expose more conceptual drill-down categories than the backend implements; the DrillDownModal "Export List" button has UI but no wired export (`Backend.md`, `Frontend.md`).
- Browser-side PDF generation is fragile for complex chart pages; `Libraries.md` recommends server-side report generation for enterprise reliability.

---

## 10. Current Notifications and Audit

**Notifications** (`Connections.md`, `Backend.md`): created on module publish (BASIC), assignment creation (direct BASIC per user), and test-failure threshold (ADMIN critical). Targeting is by `userId`, by `targetRole`, or broadcast-like; `getNotifications` returns the latest 20 plus an unread count. Admin header polls every 30s; user header loads via `NotificationsDropdown`.

**Audit** (`Backend.md`, `Frontend.md`): `audit_logs` link an `actor_id` to a user with optional `target_id` and JSON metadata. The `/admin/audit` browser is paginated (20/page) with search + date-range filters and export.

---

## 11. Current Strengths (carry-forward candidates)

Drawn from the explicit "keep" guidance across `Stack.md`, `Libraries.md`, `Backend.md`, `Frontend.md`:

1. **Coherent, modern web stack** — Next.js App Router + React 19 + TypeScript + PostgreSQL is a sound, single-language full-stack foundation. Euclid Pro's active target stack uses Drizzle with PostgreSQL.
2. **Rich, multilingual content model** — 17 languages with RTL handling, auto-translation, and auto-narration is a genuine product differentiator worth preserving.
3. **Expressive authoring schema** — seven interactive element types (incl. sequence-sorter and split-second) plus a live mobile simulator give real instructional-design range.
4. **Clear core domain** — User / Module / TrainingAssignment is a clean LMS spine; the unique `[user_id, module_id]` constraint and explicit status enums are good baseline integrity.
5. **Operational tooling exists** — audit log, notifications, CSV import/export, DB backup script, and master-data management are already present.
6. **Accessible UI primitives** — shadcn/Radix + Tailwind 4 + Lucide + Recharts give a fast, consistent, accessible component base to retain.

---

## 12. Current Limitations and Risks

Consolidated from the "risks" sections of all six docs. Grouped for downstream prioritization.

### 12.1 Security and auth
- **Inconsistent route protection:** `/admin` is middleware-protected; user routes (`/dashboard`, `/play`) are not.
- **Duplicated auth/encryption helpers:** JWT logic exists in both `lib/jwt.ts` and `lib/security.ts`; AES logic in both `lib/security.ts` and `lib/encryption.ts`.
- **Unsafe secret fallbacks:** `SESSION_SECRET` falls back to `super-secret-key-change-me-in-prod`; AES secret has a fallback. App should fail startup if secrets are missing.
- **Encryption read-path gap:** signup encrypts email/mobile, but read paths often don't decrypt, so admin UI may show ciphertext for self-registered users.
- **Inconsistent logout:** several logout buttons route to `/login` without calling `logoutUser`, so cookies may not clear.
- **Dev credentials in seed:** admin `ADMIN001 / password123`, default `Welcome@123` — must stay development-only.
- **Broad R2 CORS** (`*`, all methods) is convenient for dev but must be narrowed.

### 12.2 Data model and naming
- **`completion_date` vs `completed_date` mismatch** appears in multiple frontend flows (dashboard, user trainings popup), causing completed dates to fall back to placeholder text.
- **Department/Team conflation:** dual `department_id`/`team_id`, with UI/filters labeling departments as teams; assignment filter rename was only *partial* — `AssignmentManager` UI state is still `selectedDepts` mapping to `teamIds`.
- **Module structure overload:** DB `ModuleType` + linked modules vs. single-`content` training+assessment sections; `'TE'` stray type value.
- **`mongoId` legacy naming** for the Prisma DB id.

### 12.3 Architecture and boundaries
- **No service layer:** UI-facing server actions import Prisma directly; logic is scattered and UI-coupled, making contracts hard to version for a rewrite.
- **Prisma client path inconsistency:** app imports the generated client at `generated/prisma-client`; some scripts (incl. `seed.ts`) import `@prisma/client` directly.
- **Module storage conflates concerns:** DB JSON + R2 snapshot + legacy JS files + linked modules + training/test sections all coexist; authoring vs. published runtime storage is not separated.
- **Non-deterministic / mixed R2 keys** (current + legacy formats), unversioned.
- **Build masks errors:** `ignoreBuildErrors = true` lets TS-broken builds ship.

### 12.4 Reporting and data quality
- **Mock data in production paths:** admin "recent activity" is hardcoded.
- **Drill-down coverage incomplete** vs. chart categories; "Export List" unwired.
- **Fragile browser-side PDF**; CSV month sort returns `0` (broken sort).

### 12.5 Repository hygiene
- **Legacy/reference code in active tree:** `reference_only/` (incl. a file named `API_KEYS.txt`), stale `components/user-dashboard/dashboard/*` files, debug scripts, and planning/debug artifacts at root.
- **Generic package name** `my-v0-project`.
- **Possibly missing asset** `/grid.svg` referenced by the admin dynamic background.
- **Dependency drift:** broad shadcn/v0-generated component set, some installed-but-unused libs (`html2canvas`, `adm-zip` vs `archiver`, `@vercel/analytics`, `next-themes`); dynamic Tailwind class strings (`bg-${color}-500`) risk purge failures.
- **Misleading UI labels:** translation button says "GPT4o-mini" while the server uses `OPENAI_MODEL`.

---

## 13. Documentation Gaps (must be resolved before later phases — "don't assume")

The uploads describe the *current implementation* thoroughly but are silent on several things that Phases 2, 5, and 7 will require. These are recorded here rather than guessed:

1. **Compliance/regulatory requirements** — no documented standards, certificate validity/expiry rules, recertification cadence, or retention obligations (only a `certificate_id` field exists, with no described issuance/expiry logic).
2. **Multi-tenancy intent** — current system is single-tenant (one operator); Euclid Pro's master prompt implies a broader "enterprise SaaS" scope. Tenancy model is undefined.
3. **Competency/skills framework** — the platform tracks module completion, not competencies; no competency model, mapping, or proficiency levels are documented despite being a stated Euclid Pro pillar.
4. **Mobile/offline learning** — the player is a mobile-*styled* web view; no native app, offline sync, or PWA behavior is documented.
5. **Notification delivery channels** — in-app only; no email/SMS/push delivery documented despite contact fields existing.
6. **Certificate generation** — `certificate_id` is stored but no generation/rendering/verification flow is documented.
7. **SCORM/xAPI or external content import** — no interoperability standard is documented; content is the proprietary slide schema only.
8. **Non-functional targets** — no documented SLAs, scale targets, data residency, accessibility conformance level, or audit-retention period.

These become **inputs/questions for Phase 2 (Business Requirements Extraction)** and should be answered by you or by additional uploaded documentation, per the master prompt's "never assume functionality when documentation exists / gather requirements first" rule.

---

## 14. Carry-Forward vs. Reconsider vs. Resolve (summary)

| Decision | Items |
| --- | --- |
| **Keep** | Next.js/React/TS, PostgreSQL data foundation, R2 object storage, OpenAI + Azure Speech multilingual pipeline, shadcn/Radix/Tailwind/Lucide/Recharts, core User/Module/TrainingAssignment domain, audit + notifications + master data. Use Drizzle for the Euclid Pro target implementation. |
| **Re-architect** | Introduce a service layer (the doc proposes `AuthService`, `UserService`, `AssignmentService`, `ModuleAuthoringService`, `PublishedModuleService`, `TrainingRuntimeService`, `NotificationService`, `ReportService`, `AuditService`, `MasterDataService`, `StorageService`, `TranslationService`, `SpeechService`); separate authoring/published/runtime module storage; versioned R2 keys; unify auth/session; uniform route protection. |
| **Resolve before build** | `completion_date` naming; department/team model; module-structure overload; single ORM/client path; secret validation; remove mock data; fix CSV sort and drill-down contracts; quarantine `reference_only/` and remove `API_KEYS.txt` from source. |
| **Reconsider deps** | Server-side report/PDF generation instead of browser PDF; prune unused shadcn/v0 components and duplicate ZIP/analytics/theme libs; rename package. |

---

## 15. Phase 1 Exit Checklist

- [x] Current modules documented (§4)
- [x] Current workflows documented (§6)
- [x] Current users/roles documented (§5)
- [x] Current permissions documented (§5.4)
- [x] Current reports documented (§9)
- [x] Current architecture documented (§3)
- [x] Current strengths documented (§11)
- [x] Current limitations documented (§12)
- [x] Documentation gaps flagged for requirements gathering (§13)

**Gate status:** Phase 1 is complete and approved. The §13 gaps have been carried into the downstream open registers, and Phases 2-12 are now represented in this handoff.
