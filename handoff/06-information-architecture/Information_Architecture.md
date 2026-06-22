# Information Architecture — Euclid Pro

> **Phase:** 6 — Information Architecture
> **Builds on:** `../05-product-definition/Target_Product_Definition.md` (modules M1–M13), `../05-product-definition/User_Roles.md` (5 roles), `../05-product-definition/User_Journeys.md`, `../05-product-definition/Process_Flows.md`.
> **Companions:** `Navigation_Tree.json` (machine-readable), `Module_Relationships.md`.
> **Assumption (OR-8, documented):** single primary region, multi-tenant with per-tenant logical isolation; per-tenant region configurable later. Revisit before Phase 7 finalization if residency is contractual.

---

## 1. IA Principles

1. **Role-based workspaces.** The app presents distinct workspaces per role rather than one menu with hidden items. A user sees the workspace(s) their role grants.
2. **Tenant scoping is implicit.** In-tenant roles never choose a tenant; it is resolved from identity. Only the Platform Administrator has a tenant switcher.
3. **Mobile-first for learners.** The Learner experience is designed for phones first; admin/author workspaces are web/desktop-first but responsive.
4. **Shallow paths for frontline.** Learner reaches "start training" in ≤2 taps from login.
5. **Configuration is a first-class area.** The competency/compliance engine has its own navigable space, not buried in settings.
6. **Consistent screen anatomy.** List → detail → editor patterns repeat across modules for learnability.

## 2. Top-Level Workspaces

| Workspace | Primary roles | Platform | Purpose |
| --- | --- | --- | --- |
| **Platform Console** | Platform Admin | Web | Cross-tenant: tenants, onboarding, platform users, global audit, support. |
| **Admin Workspace** | Tenant Admin (Author/Assessor see subsets) | Web | Run training for one tenant: dashboard, users, master data, modules, assignments, compliance, reports, audit, settings. |
| **Authoring Studio** | Author, Tenant Admin | Web | Module repository + editor + preview + publish. |
| **Manager View** | Assessor/Manager | Web/tablet | Scoped dashboards, assignments, matrix, (later) verification. |
| **Learner App** | Learner (and any role acting as learner) | Mobile-first | Language gateway, dashboard, player, certificates, profile. |

## 3. Navigation Hierarchy

### 3.1 Platform Console (cross-tenant)
- **Tenants** → list · tenant detail · create/suspend
- **Onboarding & Config** → provision compliance baseline (competencies, cert rules, mappings) · config version history
- **Platform Users** → Euclid Pro staff accounts & roles
- **Global Audit** → cross-tenant audit, config-change log
- **Support** → impersonation entry/exit

### 3.2 Admin Workspace (per tenant)
- **Dashboard** → KPIs, status distributions, risk view, recent activity (real data)
- **Users** → active · pending · add user · CSV import wizard · user detail (profile + training record) · password reset
- **Master Data** → teams · designations · depots (HOME) · work-zones (ASSIGNED)
- **Modules** → repository (list + analytics) · open in Authoring Studio
- **Assignments** → overview (filter/paginate) · new/bulk assignment · assignment detail
- **Compliance** → competencies · certification rules · competency↔module/role mappings · **competency/training matrix** · config version history
- **Certificates** → issued certificates · expiry/recurring schedule
- **Reports** → analytics · drill-down · server-side PDF/CSV export
- **Audit** → tenant-scoped log (search, date filter, export)
- **Notifications** → center + preferences
- **Settings** → tenant branding · roles & permissions · languages · integrations (later)

### 3.3 Authoring Studio
- **Repository** → modules list, status (draft/published/version), search
- **Editor** → training section · assessment section · slide list · element palette (text, image/icon, video, quiz, image-slider, sequence-sorter, split-second) · per-element styling
- **Localization** → translations per language · narration (TTS) generation
- **Preview** → mobile simulator
- **Publish** → readiness check · password verification · version creation
- *(Later)* **AI Create** → prompt-to-course · document conversion

### 3.4 Manager View (scoped)
- **Team Dashboard** → population coverage & gaps
- **Assignments** → assign within scope · monitor
- **Matrix** → competency/training matrix for scope
- **Reports** → scoped exports
- *(Later)* **Verify** → in-person competency verification

### 3.5 Learner App (mobile-first)
- **Language Gateway** (entry)
- **Login / Register**
- **Dashboard** → Pending · Completed tabs
- **Module** → Training player · Test player (gated)
- **Certificates** → my certificates & expiry
- **Profile** → details · change password · language
- *(Later)* **Downloads** → offline modules

## 4. Screen Inventory (canonical IDs)

| ID | Screen | Workspace | Module |
| --- | --- | --- | --- |
| PC-01 | Tenants list | Platform Console | M1 |
| PC-02 | Tenant detail | Platform Console | M1 |
| PC-03 | Compliance provisioning | Platform Console | M4 |
| PC-04 | Config version history | Platform Console | M4 |
| PC-05 | Platform users | Platform Console | M2 |
| PC-06 | Global audit | Platform Console | M12 |
| PC-07 | Impersonation | Platform Console | M2 |
| AD-01 | Admin dashboard | Admin | M10 |
| AD-02 | Users (active/pending) | Admin | M2 |
| AD-03 | CSV import wizard | Admin | M2 |
| AD-04 | User detail | Admin | M2/M5 |
| AD-05 | Master data | Admin | M3 |
| AD-06 | Module repository | Admin/Studio | M7 |
| AD-07 | Assignments overview | Admin | M8 |
| AD-08 | New/bulk assignment | Admin | M8 |
| AD-09 | Assignment detail | Admin | M8 |
| AD-10 | Competencies | Admin | M4 |
| AD-11 | Certification rules | Admin | M4/M5 |
| AD-12 | Mappings | Admin | M4 |
| AD-13 | Competency/training matrix | Admin/Manager | M4/M10 |
| AD-14 | Certificates list | Admin | M5 |
| AD-15 | Reports | Admin | M10 |
| AD-16 | Drill-down | Admin | M10 |
| AD-17 | Audit (tenant) | Admin | M12 |
| AD-18 | Notifications center | Admin | M11 |
| AD-19 | Settings (branding/roles/languages) | Admin | M1/M2 |
| ST-01 | Module editor | Studio | M6 |
| ST-02 | Localization/narration | Studio | M6 |
| ST-03 | Preview (simulator) | Studio | M6 |
| ST-04 | Publish | Studio | M6/M7 |
| ST-05 | AI Create (later) | Studio | M6 |
| MG-01 | Team dashboard | Manager | M10 |
| MG-02 | Matrix (scoped) | Manager | M4/M10 |
| MG-03 | Verify (later) | Manager | M4 |
| LN-01 | Language gateway | Learner | M9 |
| LN-02 | Login/Register | Learner | M2 |
| LN-03 | Learner dashboard | Learner | M9 |
| LN-04 | Training player | Learner | M9 |
| LN-05 | Test player | Learner | M9 |
| LN-06 | My certificates | Learner | M5 |
| LN-07 | Profile | Learner | M2 |
| LN-08 | Downloads (later) | Learner | M9 |

## 5. Conceptual Route Structure

```
/console/...                      Platform Console (Platform Admin)
/app/(dashboard|users|master-data|modules|assignments|compliance|certificates|reports|audit|settings)
/studio/(repository|editor/:id|preview/:id)
/manager/(dashboard|matrix|reports)
/learn (gateway) · /login · /learn/dashboard · /learn/play/:moduleId/:mode · /learn/certificates · /learn/profile
```
Tenant is resolved from identity (subdomain or claim), not from the path, except in the Platform Console tenant switcher. Final routing decisions belong to Phase 8.

## 6. Mobile vs. Web

- **Learner App**: mobile-first, ≤2 taps to start, RTL-aware, large tap targets, narration controls; offline downloads added later (LN-08).
- **Admin/Studio/Manager**: web/desktop-first, dense tables and editors, responsive down to tablet; not optimized for phones.

## 7. Changes vs. ProDriver IA

- ProDriver mixed user/admin under `(user)` and `admin/`; Euclid Pro splits into five role-scoped workspaces and adds the cross-tenant **Platform Console** and a first-class **Compliance** area.
- The stale `(user)/dashboard` subfolder mixing and unprotected user routes are not carried forward; all workspaces are guarded uniformly.
