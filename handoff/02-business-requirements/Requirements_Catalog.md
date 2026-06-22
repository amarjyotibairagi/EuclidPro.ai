# Requirements Catalog — Euclid Pro

> **Phase:** 2 — Business Requirements Extraction
> **Companion to:** `BRD.md`, `Business_Rules.md`
> **Tags:** `[D]` documented in ProDriver uploads · `[O]` open/assumed (see BRD §10) · `[V]` vision-derived · `[C]` confirmed by stakeholder 2026-06-05
> **Traceability:** FR/NFR IDs are stable and will be referenced by Phase 10 user stories and Phase 12 `../12-machine-readable/feature_backlog.json`.

---

## 1. Functional Requirements

### 1.1 Identity, Access & Sessions
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-AUTH-1 | Users authenticate with an employee ID and password. | D |
| FR-AUTH-2 | Users may self-register, supplying org/master-data and contact fields, with password-strength rules. | D |
| FR-AUTH-3 | Self-registration must store contact PII encrypted and must display it decrypted to authorized admins. | D (fix) |
| FR-AUTH-4 | Sessions are token-based with a bounded lifetime; logout must reliably clear the session everywhere it is offered. | D (fix) |
| FR-AUTH-5 | Access is role-based; route protection must be uniform across user and admin surfaces. | D (fix) |
| FR-AUTH-6 | Admins may impersonate a support/shadow account with a time-bounded session and a clear "exit" path. | D |
| FR-AUTH-7 | The platform supports a layered role model: a cross-tenant **Platform Administrator** (Euclid Pro staff) plus per-tenant roles — **Tenant Administrator**, **Author**, **Assessor/Manager**, **Learner**. The Platform Administrator can act within any tenant for onboarding/configuration/support. | C |

### 1.2 Master Data
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-MD-1 | Admins manage Teams, Designations, Depots (HOME), and Work-Zones (ASSIGNED). | D |
| FR-MD-2 | Deletion of master-data linked to users must be handled explicitly (block or reassign), not fail opaquely. | D (fix) |
| FR-MD-3 | The Team/Department concept must be unified into one clearly named structure. | D (fix) |

### 1.3 User Management
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-USR-1 | Admins create users; new users receive a managed initial credential. | D |
| FR-USR-2 | Admins reset user passwords. | D |
| FR-USR-3 | Admins import users by CSV via a guided wizard (upload → map → preview → process → complete), creating pending accounts until first credential set. | D |
| FR-USR-4 | Admins view a user's profile and full training record. | D |
| FR-USR-5 | Users edit their own profile and change password. | D |
| FR-USR-6 | Active vs. pending users are distinguished; test/shadow accounts are excluded from workforce lists. | D |

### 1.4 Module Authoring
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-AUTH-MOD-1 | Authors create/edit modules containing a training section and an assessment section. | D |
| FR-AUTH-MOD-2 | Slides support element types: text, image (incl. icon), video, quiz, image-slider, sequence-sorter, split-second. | D |
| FR-AUTH-MOD-3 | Authors manage slides (add, reorder, delete) and per-element styling. | D |
| FR-AUTH-MOD-4 | Authors set assessment total marks and pass marks. | D |
| FR-AUTH-MOD-5 | Authors generate translations for text/quiz content across supported languages via AI. | D |
| FR-AUTH-MOD-6 | Authors generate per-element TTS audio per language. | D |
| FR-AUTH-MOD-7 | Authors preview content in a mobile simulator. | D |
| FR-AUTH-MOD-8 | Publishing requires re-verification of the publisher's password and surfaces readiness warnings (slides/translations/audio). | D |
| FR-AUTH-MOD-9 | Modules can be exported (ZIP/JSON) and imported. | D |
| FR-AUTH-MOD-10 | Authoring drafts, published versions, and runtime state must be separated; published modules should be versioned. | D (fix) |
| FR-AUTH-MOD-11 | The model must remove the duplicate training/test representation (single content sections vs. linked TRAINING/TEST modules) in favor of one approach. | D (fix) |

### 1.5 Assignment
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-ASG-1 | Admins filter the workforce by search, team, designation, depot, and assigned location. | D |
| FR-ASG-2 | Admins assign one or more modules to selected users with an optional due date (presets +7/+14/+30 days). | D |
| FR-ASG-3 | Bulk assignment is duplicate-safe (one active assignment per user-module pair). | D |
| FR-ASG-4 | Assignment creation notifies the affected learners. | D |
| FR-ASG-5 | Admins view assignment details per user, including progress and score, and may delete an assignment. | D |
| FR-ASG-6 | Assignment overview is filterable by status and module and is paginated. | D |

### 1.6 Training & Assessment Delivery
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-DEL-1 | Learners choose a UI language before/at login; RTL languages render right-to-left. | D |
| FR-DEL-2 | The dashboard separates pending and completed assignments. | D |
| FR-DEL-3 | The assessment is gated until the corresponding training is completed. | D |
| FR-DEL-4 | The player renders narrated, animated slides for the selected language with fallback to source language. | D |
| FR-DEL-5 | A slide advances only when its gate conditions are met (audio finished/failed, animations done, quizzes answered in test mode, sequences correct). | D |
| FR-DEL-6 | Completing training records completion and timestamp. | D |
| FR-DEL-7 | Completing an assessment computes a score and records PASSED/FAILED against pass marks. | D |
| FR-DEL-8 | A failed assessment resets the training requirement so the learner re-takes it. | D |
| FR-DEL-9 | Crossing a configurable failure threshold raises an admin alert. | D |
| FR-DEL-10 | Players and editors must share one typed content schema. | D (fix) |

### 1.7 Reporting & Analytics
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-RPT-1 | Admin dashboard shows KPIs (active workforce, completion rate, pending assessments, active assignments). | D |
| FR-RPT-2 | Dashboard shows training trend, status distributions, and a risk view. | D |
| FR-RPT-3 | Reports show summary metrics plus per-team, per-depot, per-designation, and per-module breakdowns over a date range. | D |
| FR-RPT-4 | Chart segments support drill-down to underlying records; every chart category must have a matching backend query. | D (fix) |
| FR-RPT-5 | Reports and lists export to CSV; full reports export to PDF (prefer reliable server-side generation). | D (fix) |
| FR-RPT-6 | No production view may rely on hardcoded/mock data. | D (fix) |
| FR-RPT-7 | Reporting must expose a competency/coverage view (who has completed which mandatory training). | V/O |

### 1.8 Notifications & Audit
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-NOT-1 | The system generates notifications on module publish, assignment creation, and failure-threshold events. | D |
| FR-NOT-2 | Notifications target a specific user, a role, or broadcast; users see unread counts and can mark read. | D |
| FR-NOT-3 | Notification delivery channels beyond in-app are configurable. | O |
| FR-AUD-1 | All security-relevant and data-changing actions are recorded in an audit log with actor, target, action, metadata, timestamp. | D |
| FR-AUD-2 | The audit log is searchable and filterable by date and is paginated and exportable. | D |

### 1.9 Compliance & Competency (target)
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-CMP-1 | The platform issues, stores, and can verify completion certificates, per tenant-defined issuance rules. | C |
| FR-CMP-2 | Certifications carry tenant-defined validity periods and trigger recertification reminders before expiry. | C |
| FR-CMP-3 | Each tenant defines its own competencies, levels, required certifications, and mappings to modules/roles via a built-in configuration framework (no generalized/hard-coded model); a competency matrix view reflects the tenant's configuration. | C |
| FR-CMP-4 | Recurring/mandatory training can be scheduled to repeat on a tenant-defined cadence. | C |
| FR-CMP-5 | The competency & compliance framework is initially provisioned for each tenant by the Platform Administrator (Euclid Pro) during onboarding, and is thereafter administrable by both the Platform Administrator and the tenant's administrators without code changes (define, edit, version, retire). | C |

### 1.10 Internationalization
| ID | Requirement | Tag |
| --- | --- | --- |
| FR-I18N-1 | UI and content support the 17 documented languages with RTL handling. | D |
| FR-I18N-2 | Content translation and audio generation cover all supported languages. | D |

---

## 2. Non-Functional Requirements

| ID | Requirement | Tag |
| --- | --- | --- |
| NFR-SEC-1 | No secret may have a code fallback; required secrets fail startup if absent. | D (fix) |
| NFR-SEC-2 | PII at rest is encrypted; transport is TLS. | D |
| NFR-SEC-3 | CORS and storage access are least-privilege in production. | D (fix) |
| NFR-SEC-4 | Reference/secret files must never live in the active source tree. | D (fix) |
| NFR-ARCH-1 | A service layer mediates all data access; UI does not import the ORM directly. | D (fix) |
| NFR-ARCH-2 | One client/ORM generation path and one auth/session module (no duplication). | D (fix) |
| NFR-ARCH-3 | Builds fail on type errors (no error suppression). | D (fix) |
| NFR-STOR-1 | Object-storage keys are deterministic and versioned (draft/published/assets/audio/imports/backups). | D (fix) |
| NFR-PERF-1 | Lists and reports paginate and remain responsive at enterprise workforce sizes. | D/O |
| NFR-A11Y-1 | UI meets a defined accessibility conformance level. | O |
| NFR-AVAIL-1 | Backups are automated and restorable; backup tooling is hardened. | D |
| NFR-MAINT-1 | Unused/duplicate dependencies and stale components are removed; package is product-named. | D (fix) |
| NFR-OBS-1 | Model names and external-service contracts are explicit in config and UI (no misleading labels). | D (fix) |
| NFR-SCALE-1 | Multi-tenant SaaS: tenant data is isolated; each tenant self-configures its competency/compliance framework, branding, roles, and master data. The data model supports tenancy without later redesign. | C |
| NFR-SCALE-2 | Tenant-level configuration (competencies, certs, rules, roles) is data-driven and editable by the Platform Administrator and the tenant's administrators, never requiring deployment. | C |
