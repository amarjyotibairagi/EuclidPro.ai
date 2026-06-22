# User Journeys — Euclid Pro

> **Phase:** 5 — Target Product Definition
> **Scope:** Narrative journeys for the confirmed personas. Step-level process logic (gates, branches) is in `Process_Flows.md`.
> **Personas:** Platform Administrator (PA), Tenant Administrator (TA), Author (AU), Assessor/Manager (AM), Learner (LN).

---

## J1 — Tenant Onboarding & Compliance Provisioning (PA, then TA)
1. PA creates the tenant (name, branding, domains, locale defaults).
2. In an onboarding session with the customer, PA provisions the tenant's **initial competency/compliance configuration**: competencies, levels, certification rules (validity, recertification cadence), and mappings to modules/roles.
3. PA sets up the first Tenant Administrator account and master data (teams, designations, depots, work-zones) — or hands master-data setup to the TA.
4. PA hands over; the tenant is active.
5. Later, as regulations or operations change, **TA (or PA on request)** edits the configuration; changes are versioned so prior compliance decisions stay explainable.

**Outcome:** a configured, isolated tenant whose compliance rules reflect the customer's actual obligations.

## J2 — Workforce Setup (TA)
1. TA imports users via the CSV wizard (upload → map → preview → process → complete) or adds them individually; imported users start as pending until first credential.
2. TA assigns master-data attributes (team, designation, home depot, assigned work-zone).
3. Learners self-register where permitted; contact PII is encrypted and shown decrypted to TA.

**Outcome:** a populated, attributed workforce ready for assignment.

## J3 — Content Authoring & Publish (AU)
1. AU creates a module with training and assessment sections.
2. AU builds slides using the seven element types, including scenario interactions (split-second, sequence-sorter).
3. AU sets assessment total/pass marks (pass ≤ total enforced).
4. AU generates translations (AI) and per-element narration (TTS) across needed languages; previews in the mobile simulator.
5. AU publishes — re-verifying password; readiness warnings (missing translations/audio) are surfaced; publishing creates an immutable version and notifies learners of new available training.

**Outcome:** a published, versioned, multilingual module.

## J4 — Assignment (TA / AM)
1. TA/AM filters the workforce (search, team, designation, depot, assigned location).
2. Selects modules and an optional due date (presets +7/+14/+30).
3. Bulk-assigns (duplicate-safe: one active assignment per user-module pair); each learner is notified.
4. AM monitors their population's progress and gaps.

**Outcome:** targeted assignments with due dates and learner notifications.

## J5 — Learning on Mobile (LN)
1. LN opens Euclid Pro on a phone, chooses language (RTL where applicable), logs in.
2. Dashboard shows pending vs. completed; LN opens a module's **Training**.
3. The gated player narrates and animates slides; LN advances only when gate conditions are met.
4. On training completion, the module's **Test** unlocks.
5. LN takes the assessment; score is computed against pass marks.
   - **Pass:** result recorded; certificate issued if the tenant's rules say so.
   - **Fail:** training resets; LN must retake training before re-attempting; repeated failures raise an admin alert.
6. (Later) LN downloads a module for offline reference when connectivity is poor.

**Outcome:** completed, scored training with compliant evidence.

## J6 — Certification, Expiry & Recertification (system + LN + TA)
1. On meeting tenant-defined conditions, the system issues a certificate with a validity period.
2. Before expiry, the system sends pre-expiry reminders to the LN (and surfaces lapses to TA/AM).
3. Recurring training auto-reschedules per the tenant's cadence; the LN sees a new assignment.
4. The competency/training matrix reflects current vs. lapsed status across the workforce.

**Outcome:** continuous compliance with minimal manual tracking.

## J7 — Compliance Lapse → Auto Re-assignment (system, internal closed loop)
1. The compliance engine detects a lapse (expired cert) or a failure-threshold event.
2. It triggers an automatic re-assignment of the relevant training/assessment.
3. The LN is notified; the matrix flags the gap until resolved.

**Outcome:** the platform's internal analogue to an operations-driven training loop — no inspections product required.

## J8 — Reporting & Audit (TA / AM / PA)
1. TA/AM opens dashboards and reports for their scope: KPIs, status distributions, per team/depot/designation/module, and the competency matrix.
2. Drills into any chart segment to the underlying records (every segment resolves to a real query).
3. Exports CSV or a server-generated PDF.
4. PA/TA reviews the tenant-scoped audit trail for security and configuration changes.

**Outcome:** trustworthy, exportable, audit-ready insight.

## J9 — Support Impersonation (PA / TA)
1. With cause, PA (or TA within their tenant, if enabled) enters a time-bounded impersonation session.
2. Actions are clearly attributed and audited; a clear exit restores the original identity.

**Outcome:** safe, accountable support.
