# Feature Inventory — SafetyCulture Training (Benchmark)

> **Phase:** 3 — SafetyCulture Analysis
> **Purpose:** A structured, paraphrased catalog of SafetyCulture Training capabilities for Phase 4 gap analysis against Euclid Pro.
> **Source basis:** SafetyCulture public product/help pages and third-party reviews, 2026-06-05.
> **Columns:** *Capability* · *Notes* · *Euclid Pro status* (D = ProDriver has it · O = Euclid Pro open requirement · — = absent/not planned).

## 1. Authoring & Content
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| Template-based course creator | 80+ interactive templates; no-code | D (custom slide editor) |
| AI course generation from prompt | Full first-draft course from a topic prompt | — |
| Document conversion (PPT/PDF/DOCX → course) | AI converts existing docs to lessons | — |
| Create from photos | Photograph materials → course | — |
| In-lesson AI assist | Rewrite text, generate questions, add narration | partial (translation + TTS) D |
| Editable course library | 1,000+ courses, 25+ industries, some accredited | — |
| AI translation | Localize courses at scale | D |
| AI/auto narration | Voiceover generation | D (Azure TTS) |
| Course versioning | Update without rebuild; re-trigger completion | O (FR-AUTH-MOD-10) |
| Interactive element types | Quizzes, games, video, assessments | D (7 element types incl. sequence-sorter, split-second) |

## 2. Delivery & Learner Experience
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| Mobile-first delivery | iOS/Android + web | D (mobile-styled web) |
| Offline learning | Download on WiFi, complete offline, sync | O (OR-4) |
| Microlearning format | Bite-sized lessons | partial |
| Gamification | Badges, achievements, leaderboards, banners | — |
| Social/peer learning | In-lesson interaction | — |
| Branded learner portal | Org branding | partial |
| Multi-language learner UI | Many languages | D (17, incl. RTL — broader) |

## 3. Assessment & Competency
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| In-lesson quizzes/assessments | Scored | D |
| Spaced-repetition refresh quizzing | Retention reinforcement | — |
| In-lesson feedback collection | Comprehension checks | — |
| In-person competency verification | Assessor-verified, recorded with digital records | O (FR-CMP-3) |
| Group training / QR attendance | In-person session tracking | — |
| Competency/training matrix | Bird's-eye mandatory-course coverage | O (FR-RPT-7) |

## 4. Certification & Compliance
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| Certificate storage per user | Credentials & licenses | partial (certificate_id field only) D |
| Certificate expiry tracking | Expiration dates | O (FR-CMP-2) |
| Recurring/repeating training | Set once, auto-repeat with reminders | O (FR-CMP-4) |
| Pre-expiry reminders | Automated notifications | O |
| Combined digital + in-person records | Audit-ready | O |

## 5. Assignment & Scheduling
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| Group/segment targeting | Right course to right team | D (filter-based) |
| Learning paths | Sequenced curricula | O |
| Due dates / time frames / repeat frequency | Scheduling controls | D (due dates only) |
| Reminders | Automated nudges | partial (notifications) D |

## 6. Analytics & Reporting
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| Course/lesson/slide-level drill-down | Pinpoint sticking points | partial (chart drill-down) D |
| User & group analytics | Performance by cohort | D |
| Completion & score reporting | Per-user reports | D |
| Filtering (time, group, mandatory, active) | Flexible slicing | partial D |
| BI integration (Power BI / Tableau) | Enterprise dashboards | — |
| Exports | Data download | D (CSV/PDF) |

## 7. Administration & Platform
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| Advanced user permissions | Granular control | O (FR-AUTH-7) |
| SSO / identity portal | Company IdP | O |
| Public API | Automation/custom scripts | O |
| Third-party integrations | Common tools | O |
| Import existing LMS content | Migrate without rebuild | O (OR-7) |
| Encryption at rest/in transit | AES-256 / TLS 1.2+ | D (AES + TLS) |
| Free tier + per-seat pricing | Free ≤10; ~US$24/seat/mo premium (approx.) | n/a |

## 8. Wider-Platform (out of Euclid Pro scope unless confirmed)
| Capability | Notes | Euclid Pro status |
| --- | --- | --- |
| Inspections/audits | Mobile checklists, photo evidence, PDF reports | — |
| Issues / actions / tasks | Corrective workflow | — |
| Asset management | Equipment tracking | — |
| Sensors / IoT | Environmental monitoring | — |
| Operations→training closed loop | Incident auto-assigns training | — (internal analogue proposed) |
| Marketplace | Add-ons/content | — |

---

### Legend summary
- **Clear gaps to consider (O/—):** AI authoring (prompt/doc/photo), course library, offline learning, gamification, social learning, certificate expiry & recurring training, competency/training matrix, learning paths, BI integration, SSO, API, content import, course versioning.
- **Euclid Pro parity or advantage (D):** custom interactive element types (split-second, sequence-sorter), 17-language + RTL support, AI translation + TTS, assignment with filters, audit log, master data, CSV/PDF export, failure-driven retraining loop.
