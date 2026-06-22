# User Roles — Euclid Pro

> **Phase:** 5 — Target Product Definition
> **Confirmed 2026-06-05:** layered role model — a cross-tenant **Platform Administrator** plus per-tenant **Tenant Administrator**, **Author**, **Assessor/Manager**, **Learner**.
> **Companions:** `Target_Product_Definition.md`, `User_Journeys.md`, `Process_Flows.md`. Permissions trace to `../02-business-requirements/Requirements_Catalog.md` and `../02-business-requirements/Business_Rules.md`.

---

## 1. Role Model Overview

| Role | Scope | Set by |
| --- | --- | --- |
| Platform Administrator | Cross-tenant (Euclid Pro staff) | Euclid Pro |
| Tenant Administrator | Single tenant | Platform Admin (initially); Tenant Admin can grant within tenant |
| Author | Single tenant | Tenant Admin |
| Assessor / Manager | Single tenant (often a team/depot) | Tenant Admin |
| Learner | Single tenant | Tenant Admin / import / self-registration |

Cross-tenant access is exclusive to the Platform Administrator and is always audited (`BR-CMP-7`, M12).

## 2. Role Definitions

### 2.1 Platform Administrator (Euclid Pro)
The vendor operator. Onboards tenants and **provisions each tenant's initial competency/compliance configuration** in consultation with the customer (`FR-CMP-5`, `BR-CMP-1`). Can later modify any tenant's configuration on request (`BR-CMP-6`). Provides support, including impersonation. Operates across tenants; every cross-tenant action is audited.

### 2.2 Tenant Administrator
Runs Euclid Pro for one organization. Manages users, master data, modules, assignments, reporting, and audit **within the tenant**. **Can modify the tenant's own competency/compliance configuration** after the vendor-provisioned baseline (`BR-CMP-6`). Manages role grants within the tenant.

### 2.3 Author
Creates and edits content within the tenant: modules, slides, element types, translations, narration, preview, and publish (publish requires password re-verification, `BR-MOD-5`). Does not manage users or compliance configuration.

### 2.4 Assessor / Manager
Oversees a population (e.g., a team/depot). Views progress, competency coverage, and gaps; runs reports for their scope; (later) performs in-person competency verification. Read-mostly plus verification actions; no authoring or configuration rights.

### 2.5 Learner
The workforce member. Completes assigned training/assessments on mobile, in their chosen language; views own dashboard, results, and certificates; edits own profile and password. No administrative access.

## 3. Permission Matrix (target)

Legend: ✓ allowed · S = scoped (own/assigned population only) · — not allowed.

| Capability | Platform Admin | Tenant Admin | Author | Assessor/Mgr | Learner |
| --- | --- | --- | --- | --- | --- |
| Create/suspend tenants | ✓ | — | — | — | — |
| Provision initial compliance config | ✓ | — | — | — | — |
| Modify compliance config (post-baseline) | ✓ (any tenant) | ✓ (own tenant) | — | — | — |
| Manage users / roles | ✓ (any) | ✓ (own tenant) | — | — | — |
| Import users (CSV) | ✓ | ✓ | — | — | — |
| Manage master data | ✓ | ✓ | — | — | — |
| Author / edit modules | ✓ | ✓ | ✓ | — | — |
| Publish modules | ✓ | ✓ | ✓ | — | — |
| Create / manage assignments | ✓ | ✓ | — | S (own population) | — |
| View reports / matrix | ✓ (any) | ✓ (own tenant) | S (own content) | S (own population) | — |
| View audit log | ✓ (any) | ✓ (own tenant) | — | — | — |
| In-person competency verification (later) | ✓ | ✓ | — | ✓ | — |
| Take training / assessment | ✓* | ✓* | ✓* | ✓* | ✓ |
| View own certificates / profile | ✓ | ✓ | ✓ | ✓ | ✓ |
| Impersonate (support) | ✓ | S (own tenant, if enabled) | — | — | — |

\* Administrative roles may hold a learner capacity via their own account.

## 4. Access Control Rules (carried/added)

- **AC-1** Uniform protection across all surfaces — no unprotected learner routes (`FR-AUTH-5`, `BR-ACC-4`; fixes the documented ProDriver gap).
- **AC-2** Every request resolves to a tenant; non-Platform roles cannot read or write outside their tenant.
- **AC-3** Impersonation sessions are time-bounded with a clear exit and full restoration (`BR-ID-8`).
- **AC-4** All configuration changes (M4/M5) and cross-tenant actions are audited with actor, tenant, before/after, and timestamp.
- **AC-5** Role grants are least-privilege; capabilities map explicitly to roles (`BR-ACC-5`).

## 5. Migration From ProDriver Roles

ProDriver's two roles map forward as: ADMIN → **Tenant Administrator** (with Author/Assessor split out as needed), BASIC → **Learner**. The **Platform Administrator** is new (required by multi-tenancy). Shadow/test accounts become the impersonation mechanism under AC-3.

> **Note:** "S" in the matrix denotes scoped access (own/assigned population only).
