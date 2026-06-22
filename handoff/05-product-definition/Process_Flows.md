# Process Flows — Euclid Pro

> **Phase:** 5 — Target Product Definition
> **Scope:** Step/branch-level logic for the critical processes behind `User_Journeys.md`. Rules referenced as `BR-*` / `FR-*` from Phase 2. These describe behavior, not implementation.

---

## P1 — Tenant Onboarding & Config Provisioning

```
PA creates tenant (branding, locale, domains)
        │
        ▼
PA + customer define compliance baseline ──► competencies, levels,
        │                                     cert rules (validity, recert cadence),
        │                                     mappings (competency→module/role)
        ▼
Save as Config Version 1 (audited)  [FR-CMP-5, BR-CMP-1]
        │
        ▼
Create first Tenant Admin + master data ──► Tenant = ACTIVE
        │
        ▼
(Later) PA or TA edits config ──► new Config Version N (audited)  [BR-CMP-6]
```

## P2 — User Onboarding (CSV import)

```
TA uploads CSV ─► Map columns ─► Preview/validate
        │                              │
        │                       errors? ──► fix & re-preview
        ▼
Process ─► create PENDING users (no credential)  [BR-ID-2]
        │
        ▼
User sets credential ─► ACTIVE   (self-registration path: encrypt PII [BR-ID-5],
                                  reject duplicate employee_id [BR-ID-3])
```

## P3 — Authoring → Publish

```
Create/Load module (training + assessment sections)  [BR-MOD-2]
        │
        ▼
Edit slides/elements ──► quizzes only in assessment mode  [BR-MOD-3]
        │
        ▼
Set marks ──► validate pass_marks ≤ total_marks  [BR-MOD-4]
        │
        ▼
Generate translations (AI) + narration (TTS), all languages  [FR-AUTH-MOD-5/6]
        │
        ▼
Preview (mobile simulator)
        │
        ▼
Publish ──► verify current password  [BR-MOD-5]
        │        │
        │   warnings? (missing translations/audio) ──► surface, allow with ack [BR-MOD-6]
        ▼
Create immutable published version  [BR-MOD-8]
        │
        ▼
Notify learners of new training  [BR-MOD-7]
```

## P4 — Assignment

```
Filter workforce (search, team, designation, depot, assigned loc)  [FR-ASG-1]
        │
        ▼
Select module(s) + optional due date (+7/+14/+30)  [BR-ASG-3]
        │
        ▼
Bulk create ──► skip duplicates (one active per user-module)  [BR-ASG-1]
        │
        ▼
Record assigned_by + timestamp  [BR-ASG-2]  ──►  Notify each learner  [BR-ASG-4]
```

## P5 — Training & Assessment Lifecycle

```
Open module
        │
        ▼
TRAINING ──► per-slide advance gate:
        │     audio finished/failed AND animations done  [BR-LC-2]
        ▼
Training complete ──► status COMPLETED + timestamp  [BR-LC-3]
        │
        ▼
TEST unlocks (only after training complete)  [BR-LC-1]
        │
        ▼
ASSESSMENT ──► advance gate adds: all quizzes answered + sequences correct  [BR-LC-2]
        │
        ▼
Score vs pass_marks  [BR-LC-4]
        ├─ PASS ─► test PASSED + marks ─► trigger certificate eval (P6)
        └─ FAIL ─► test FAILED ─► reset training to NOT_STARTED, clear completion  [BR-LC-5]
                          │
                          ▼
                 failure count ≥ threshold? ─► raise ADMIN critical alert  [BR-LC-6]
```

## P6 — Certificate Issuance, Expiry & Recertification

```
Assessment PASS (or tenant-defined completion condition)
        │
        ▼
Evaluate tenant cert rules  [BR-CMP-2]
        │
        ▼
Issue certificate + set validity period  [FR-CMP-1/2]
        │
        ▼
Schedule pre-expiry reminder + recurring cadence  [BR-CMP-3/5]
        │
        ▼
Approaching expiry? ─► notify learner (+ surface to TA/AM)
        │
        ▼
Expired? ─► flag NON-COMPLIANT in matrix ─► auto re-assign (P7)
```

## P7 — Compliance Lapse → Auto Re-assignment (internal closed loop)

```
Compliance engine signal:
   • certificate expired,  OR
   • failure-threshold event,  OR
   • new mandatory competency mapped to a role/user
        │
        ▼
Determine required module(s) from competency→module mapping  [FR-CMP-3]
        │
        ▼
Auto-create assignment (duplicate-safe)  ─►  Notify learner
        │
        ▼
Matrix shows gap until completion clears it
```

## P8 — Reporting & Drill-down

```
Select scope + date range + filters (team/depot/designation/active/mandatory)
        │
        ▼
Aggregate (server-side) ─► KPIs, status pies, breakdown bars, competency matrix
        │
        ▼
Click segment ─► drill-down resolves to a REAL query for that exact category  [BR-RPT-2]
        │
        ▼
Export ─► CSV (correct ordering [BR-RPT-3]) or server-generated PDF
        │
        ▼
(No production panel uses mock data  [BR-RPT-1])
```

## P9 — Access Control (every request)

```
Request ─► authenticated?  ── no ─► redirect to login  [BR-ACC-3]
        │ yes
        ▼
Resolve tenant + role
        │
        ├─ Platform Admin ─► cross-tenant allowed (audited)  [AC-4]
        ├─ in-tenant role ─► scope to tenant; capability allowed for role?  [BR-ACC-1, AC-2/AC-5]
        │                         └─ no ─► deny / redirect to permitted home  [BR-ACC-2]
        ▼
Proceed ─► write audit entry for security/data-changing actions  [BR-NA-3]
```
