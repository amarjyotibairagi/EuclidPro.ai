# Project Context — Euclid Pro

> **Purpose:** This file gives AI coding agents the minimum context to understand what they are building and why. Read this first; reference the detailed docs for specifics.

## What Is Euclid Pro?
A multi-tenant, mobile-first SaaS platform for enterprise training, competency, and compliance management. It targets safety-critical, frontline, and driver/fleet workforces. Each customer organization (tenant) subscribes, gets a compliance framework provisioned by the platform vendor, and can manage/modify it over time.

## Key Decisions (already confirmed, do not re-decide)
1. **Multi-tenant SaaS** — shared schema, `tenant_id` on every tenant-owned table, row-level isolation.
2. **Vendor-provisioned, then jointly-modifiable compliance** — Euclid Pro (Platform Admin) provisions the initial competency/compliance config per tenant during onboarding; both PA and Tenant Admin can modify afterward.
3. **Role model** — Platform Admin (cross-tenant) + per-tenant: Tenant Admin, Author, Assessor/Manager, Learner.
4. **Mobile-first for learners** — phone-optimized player; tablet-ready admin dashboards; zero horizontal overflow at any breakpoint.
5. **Credit-based AI consumption** — fabrication, translation, narration consume credits; trainer sees cost and confirms before use.
6. **Source-language-first content** — modules publish in source language; translations are optional overlays per the trainer's workforce languages.
7. **AI content fabrication** — 7-stage pipeline with human gates; AI for creative/analytical, code for mechanical.
8. **17 languages + RTL** — Arabic, Urdu, Pashto are RTL; all CSS uses logical properties.

## Stack (carry-forward from ProDriver, improved)
- **Framework:** Next.js App Router + React + TypeScript.
- **Database:** PostgreSQL via Drizzle ORM.
- **Storage:** Cloudflare R2 (S3-compatible).
- **AI:** OpenAI (translation), Azure Speech (TTS), configurable provider (fabrication).
- **UI:** Tailwind CSS 4 + shadcn/Radix + Lucide icons + Recharts.

## Authoritative Documents
| Topic | File |
| --- | --- |
| Existing system baseline | `../01-document-ingestion/Existing_System_Assessment.md` |
| Requirements & rules | `../02-business-requirements/BRD.md`, `../02-business-requirements/Requirements_Catalog.md`, `../02-business-requirements/Business_Rules.md` |
| Product definition | `../05-product-definition/PRD.md`, `../05-product-definition/Target_Product_Definition.md` |
| Roles & permissions | `../05-product-definition/User_Roles.md` |
| Journeys & processes | `../05-product-definition/User_Journeys.md`, `../05-product-definition/Process_Flows.md` |
| Navigation & IA | `../06-information-architecture/Information_Architecture.md`, `../06-information-architecture/Navigation_Tree.json`, `../06-information-architecture/Module_Relationships.md` |
| Data model | `../07-data-modeling/ERD.md`, `../07-data-modeling/Database_Architecture.md`, `../07-data-modeling/database_schema.json` |
| Services & APIs | `../08-application-architecture/System_Architecture.md`, `../08-application-architecture/Service_Architecture.md`, `../08-application-architecture/api_catalog.json` |
| Integrations | `../08-application-architecture/Integration_Specification.md` |
| AI fabrication | `../08-application-architecture/Content_Fabrication_Pipeline.md` |
| UX & design | `../09-ux-design/UX_Guidelines.md`, `../09-ux-design/Design_System.md`, `../09-ux-design/Wireframe_Specifications.md`, `../09-ux-design/Accessibility_Guidelines.md` |
| Dev planning | `../10-development-planning/Epic_List.md`, `../10-development-planning/User_Stories.md`, `../10-development-planning/Acceptance_Criteria.md`, `../10-development-planning/Sprint_Plan.md`, `../10-development-planning/Development_Roadmap.md` |
