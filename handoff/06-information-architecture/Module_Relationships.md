# Module Relationships — Euclid Pro

> **Phase:** 6 — Information Architecture
> **Purpose:** Define how the functional modules (M1–M13 from `../05-product-definition/Target_Product_Definition.md`) relate — navigationally, by data dependency, and by event flow — so Phase 7 (data) and Phase 8 (services) inherit clear boundaries.
> **Companions:** `Information_Architecture.md`, `Navigation_Tree.json`.

---

## 1. Module Index

| ID | Module | Workspace home |
| --- | --- | --- |
| M1 | Tenancy & Onboarding | Platform Console / Admin Settings |
| M2 | Identity & Access | All (cross-cutting) |
| M3 | Master Data | Admin |
| M4 | Competency & Compliance Engine | Admin Compliance / Platform Console |
| M5 | Certificate Lifecycle | Admin / Learner |
| M6 | Content Authoring | Authoring Studio |
| M7 | Content Repository & Storage | Admin / Studio |
| M8 | Assignment | Admin / Manager |
| M9 | Learning Delivery | Learner App |
| M10 | Reporting & Analytics | Admin / Manager |
| M11 | Notifications | All |
| M12 | Audit & Governance | Admin / Platform Console |
| M13 | Integration & API (later) | Admin Settings |

## 2. Dependency Types

- **scopes** — M provides the boundary every other module operates inside.
- **gates** — M controls whether an action is permitted.
- **feeds** — M produces data another module consumes.
- **triggers** — an event in M initiates behavior in another.

## 3. Relationship Matrix (row depends on / relates to column)

| ↓ depends on → | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 | M9 | M10 | M11 | M12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **M1 Tenancy** | – | gates | – | – | – | – | – | – | – | – | – | feeds |
| **M2 Identity** | scopes | – | – | – | – | – | – | – | – | – | – | feeds |
| **M3 Master Data** | scopes | gates | – | – | – | – | – | – | – | – | – | feeds |
| **M4 Compliance** | scopes | gates | feeds | – | triggers | – | feeds | triggers | – | feeds | triggers | feeds |
| **M5 Certificates** | scopes | gates | – | feeds | – | – | – | triggers | – | feeds | triggers | feeds |
| **M6 Authoring** | scopes | gates | – | – | – | – | feeds | – | – | – | triggers | feeds |
| **M7 Repository** | scopes | gates | – | – | – | feeds | – | feeds | feeds | feeds | – | feeds |
| **M8 Assignment** | scopes | gates | feeds | feeds | – | – | feeds | – | feeds | feeds | triggers | feeds |
| **M9 Delivery** | scopes | gates | – | triggers | triggers | – | feeds | feeds | – | feeds | triggers | feeds |
| **M10 Reporting** | scopes | gates | feeds | feeds | feeds | – | feeds | feeds | feeds | – | – | – |
| **M11 Notifications** | scopes | gates | – | – | – | – | – | – | – | – | – | feeds |
| **M12 Audit** | scopes | feeds | – | – | – | – | – | – | – | – | – | – |

## 4. Key Event Flows

```
PUBLISH:   M6 Authoring ─publish→ M7 Repository ─version available→ M11 (notify learners), M12 (audit)
ASSIGN:    M8 ─create→ M9 (appears on dashboard), M11 (notify), M12 (audit)
COMPLETE:  M9 ─training done→ M9 (unlock test); M9 ─test pass→ M5 (cert eval), M10, M12
FAIL:      M9 ─test fail→ M9 (reset training); threshold→ M11 (admin alert), M12
CERTIFY:   M5 ─issue→ M10 (matrix), M11 (reminder schedule), M12
EXPIRE:    M5 ─expiry/lapse→ M4 (non-compliant), M8 (auto re-assign), M11, M12
CONFIG:    M4 ─provision/edit→ M4 (version), M12 (audit)   [PA at onboarding; PA+TA after]
```

## 5. The Internal Closed Loop

The differentiating loop runs entirely inside the product, no inspections module needed:

```
M9 failure  ─┐
M5 expiry   ─┼─► M4 evaluates compliance state ─► M8 auto re-assignment ─► M9 ─► (re)completion ─► clears gap in M10 matrix
M4 new map  ─┘
```

## 6. Boundary Guidance for Phases 7–8

- **Tenant scope (M1) is a first-class dimension on every entity** — not an afterthought. Phase 7 must put tenant identity on all tenant-owned tables; Phase 8 must enforce it in the service layer (never trust the client).
- **M4 is configuration data, not code.** Competencies, rules, and mappings are versioned records; the evaluation engine reads them. This is the highest-novelty boundary and should be modeled before the rest of the ERD settles.
- **M6 (authoring) vs M7 (repository) vs M9 (delivery) must use one shared content schema** but three storage representations (draft / published-immutable / runtime), resolving the documented ProDriver conflation.
- **M5 and M8 are event-driven** off M9 and M4; design them around the event flows in §4 rather than as passive CRUD.
- **M10 and M12 are read/append consumers** — they should never be in the write path of the domain modules.

## 7. Carry-Forward Mapping (ProDriver → Euclid Pro modules)

| ProDriver area | Euclid Pro module(s) |
| --- | --- |
| auth.ts / middleware / impersonation | M2 |
| master-data.ts | M3 |
| modules.ts / module-editor.ts | M6, M7 |
| assignments.ts / getDriverTrainings | M8 |
| module-player / driver-training.ts | M9 |
| reports.ts / getAdminStats / csv-export | M10 |
| notifications.ts | M11 |
| audit.ts | M12 |
| *(new)* tenancy, compliance engine, certificates | M1, M4, M5 |
