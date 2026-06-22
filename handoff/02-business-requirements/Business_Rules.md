# Business Rules — Euclid Pro

> **Phase:** 2 — Business Requirements Extraction
> **Companion to:** `BRD.md`, `Requirements_Catalog.md`
> **Definition:** A business rule is a constraint on behavior or data that holds regardless of implementation. Each rule below is either observed in the ProDriver uploads `[D]` or proposed to resolve a documented defect `[FIX]` or flagged as needing confirmation `[O]`.
> **No technical design here.** Rules are stated in domain language.

---

## 1. Identity & Accounts

- **BR-ID-1 `[D]`** A user is uniquely identified by employee ID; two active accounts cannot share an employee ID.
- **BR-ID-2 `[D]`** An account without a set credential is "pending" and cannot log in until a credential is set.
- **BR-ID-3 `[D]`** Self-registration is rejected if the employee ID already belongs to an active account.
- **BR-ID-4 `[D]`** Passwords must contain upper- and lower-case letters, a number, and a special character, with a minimum length.
- **BR-ID-5 `[D]`** Contact details (email, mobile) captured at self-registration are stored encrypted.
- **BR-ID-6 `[FIX]`** Encrypted contact details must be decrypted for authorized admin views (no ciphertext shown in the UI).
- **BR-ID-7 `[D]`** A shadow/support account belongs to exactly one parent admin and is excluded from workforce counts and assignment pools.
- **BR-ID-8 `[D]`** Impersonation sessions are time-bounded and retain the originating admin's identity for restoration.

## 2. Roles & Access

- **BR-ACC-1 `[D]`** Only administrators may manage users, master data, modules, assignments, reports, and audit.
- **BR-ACC-2 `[D]`** A non-admin attempting to reach an admin surface is redirected to their dashboard.
- **BR-ACC-3 `[D]`** An unauthenticated user attempting a protected surface is redirected to login.
- **BR-ACC-4 `[FIX]`** Protection applies uniformly to learner and admin surfaces alike (no unprotected learner routes).
- **BR-ACC-5 `[O]`** Where finer roles exist (author, reviewer, team lead, compliance), each capability maps to an explicit role grant.

## 3. Master Data

- **BR-MD-1 `[D]`** A location is exactly one type: a home depot (HOME) or an operational work-zone (ASSIGNED).
- **BR-MD-2 `[FIX]`** A master-data record that is referenced by users may not be silently deleted; deletion is blocked or requires reassignment.
- **BR-MD-3 `[D]`** A user may have both a home location and an assigned location.

## 4. Module Authoring & Publishing

- **BR-MOD-1 `[D]`** A module has a unique slug.
- **BR-MOD-2 `[D]`** A module separates training content from assessment content.
- **BR-MOD-3 `[D]`** Quiz elements may be added only in assessment mode, not in training mode.
- **BR-MOD-4 `[D]`** Assessment pass marks must not exceed total marks. `[FIX: enforce explicitly]`
- **BR-MOD-5 `[D]`** Publishing requires the publisher to re-verify their current password.
- **BR-MOD-6 `[D]`** Publishing is permitted with readiness warnings (missing translations/audio) but the warnings must be surfaced.
- **BR-MOD-7 `[D]`** Publishing a module notifies the learner population of new available training.
- **BR-MOD-8 `[FIX]`** A published module version is immutable; edits create a new draft/version rather than mutating published content.

## 5. Assignment

- **BR-ASG-1 `[D]`** At most one active assignment exists per user-module pair (duplicates are skipped on bulk assignment).
- **BR-ASG-2 `[D]`** Creating an assignment records who assigned it and when.
- **BR-ASG-3 `[D]`** A due date is optional; presets are +7, +14, +30 days from assignment.
- **BR-ASG-4 `[D]`** Creating assignments notifies each affected learner.

## 6. Training & Assessment Lifecycle

- **BR-LC-1 `[D]`** A learner may not start the assessment for a module until that module's training is COMPLETED.
- **BR-LC-2 `[D]`** A training slide may advance only when all gate conditions are satisfied: audio finished or failed, animations complete, and (in assessment mode) all quizzes answered and all sequence interactions correct.
- **BR-LC-3 `[D]`** Completing training sets training status to COMPLETED with a completion timestamp.
- **BR-LC-4 `[D]`** An assessment result is PASSED if the obtained marks meet or exceed pass marks; otherwise FAILED.
- **BR-LC-5 `[D]`** A FAILED assessment resets the module's training status to NOT_STARTED and clears its completion timestamp, requiring the learner to retake training before re-attempting the assessment.
- **BR-LC-6 `[D]`** When a learner's failed attempts cross a configurable threshold, an administrative critical alert is raised.
- **BR-LC-7 `[D]`** Valid training statuses are NOT_STARTED, ONGOING, COMPLETED; valid test statuses are NOT_STARTED, ONGOING, PASSED, FAILED.

## 7. Localization

- **BR-LOC-1 `[D]`** The platform supports the 17 documented languages; Arabic, Urdu, and Pashto render right-to-left.
- **BR-LOC-2 `[D]`** When a translation for the selected language is missing for an element, the player falls back to the source-language content.

## 8. Notifications & Audit

- **BR-NA-1 `[D]`** Notifications are typed CRITICAL, OPERATIONAL, or INFO.
- **BR-NA-2 `[D]`** A notification targets a specific user, a role, or all; reading it marks it read and may route to a linked destination.
- **BR-NA-3 `[D]`** Security-relevant and data-changing actions are written to the audit log with actor, optional target, action, metadata, and timestamp.

## 9. Reporting Integrity

- **BR-RPT-1 `[FIX]`** No production report or dashboard panel may display hardcoded/mock data.
- **BR-RPT-2 `[FIX]`** Every drillable chart segment must resolve to a real backend query for that exact category.
- **BR-RPT-3 `[FIX]`** Tabular exports must preserve their intended ordering (e.g., month-wise data sorted chronologically).

## 10. Compliance & Competency (tenant-configurable — confirmed 2026-06-05)

- **BR-CMP-1 `[C]`** Each tenant has its own competency & compliance framework. The **initial** configuration is provisioned by Euclid Pro (Platform Administrator) during onboarding, based on agreement with the tenant. The platform supplies the configurable engine, not a fixed/generalized rule set.
- **BR-CMP-2 `[C]`** A certificate is issued when a learner satisfies the completion/pass conditions defined by the tenant for that competency or module.
- **BR-CMP-3 `[C]`** A certification's validity period is tenant-defined; the platform warns before expiry and flags lapsed certifications as non-compliant according to the tenant's rules.
- **BR-CMP-4 `[C]`** A competency is satisfied by completing its tenant-mapped module(s)/assessment(s) at the tenant-defined level.
- **BR-CMP-5 `[C]`** Recurring mandatory training reschedules on completion per the tenant-defined cadence.
- **BR-CMP-6 `[C]`** After initial vendor provisioning, **both** the Platform Administrator and the tenant's own administrators can create, edit, version, and retire that tenant's competencies and compliance rules through configuration, without code or deployment changes.
- **BR-CMP-7 `[C]`** A tenant's competency/compliance configuration is isolated from other tenants' configurations.

---

### Rules carried forward as defects to fix (cross-reference Phase 1 §14)
`[FIX]`-tagged rules above correspond to documented ProDriver issues: encryption read-path, uniform route protection, master-data deletion safety, immutable published versions, pass/total mark validation, mock-data removal, drill-down contract completeness, and export ordering.

---

## 11. Credit System (confirmed 2026-06-05)

- **BR-CR-1 `[C]`** AI-powered operations (content fabrication, translation generation, narration generation) consume credits from the tenant's balance.
- **BR-CR-2 `[C]`** Credit pricing is defined at the platform level by the Platform Administrator; each operation type has a predetermined credit cost displayed to the trainer before use.
- **BR-CR-3 `[C]`** Before any credit-consuming operation, the system displays the estimated credit cost to the trainer and requires confirmation before proceeding.
- **BR-CR-4 `[C]`** Credits are reserved (soft hold) when the operation starts and committed (deducted) when the operation completes successfully. On failure, the reservation is released.
- **BR-CR-5 `[C]`** A credit-consuming operation is blocked if the tenant's balance is insufficient; the trainer is shown the shortfall and directed to request a top-up.
- **BR-CR-6 `[C]`** Credit top-ups are managed by the Platform Administrator. Self-service purchase may be added later.
- **BR-CR-7 `[C]`** All credit transactions (debits, top-ups, adjustments, refunds) are recorded in an append-only ledger with the balance-after snapshot, actor, reference, and the pricing used at the time of debit.

## 12. Content Localization & Narration (clarified 2026-06-05)

- **BR-LOC-1 `[C]`** A module is authored and publishable in its source language. Translation into additional languages is an **optional, post-authoring step** selected by the trainer based on their workforce's language needs.
- **BR-LOC-2 `[C]`** Content text elements are structured as a source-language layer with separate translation overlays per language. The source text is never overwritten by a translation; translations are additive.
- **BR-LOC-3 `[C]`** The trainer selects which languages to translate into; translation generation (AI) and narration generation (TTS) are triggered per selected language and consume credits per `BR-CR-1`.
- **BR-LOC-4 `[C]`** Narration is generated per element per selected language. The trainer may generate narration for any subset of the 17 supported languages.
- **BR-LOC-5 `[D]`** When a translation is missing for the learner's selected language, the player falls back to the source-language content (carry-forward from ProDriver `BR-LOC-2`).
