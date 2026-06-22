# EuclidPro Project Overview

This document is the authoritative current-state overview for the EuclidPro repository.

It is intended for future developers, AI agents, maintainers, and project stakeholders who need a single place to understand:

- What the product is.
- What is already implemented.
- What is partially implemented or actively evolving.
- What remains planned.
- How the codebase is structured.
- How security, tenancy, AI generation, media, and deployment are arranged.

This document is grounded in the repository source, schema, configuration, architecture docs, and handoff material.

## 1. Project Purpose

EuclidPro is a multi-tenant training, compliance, and content authoring platform.

At a product level, it combines:

- A public branded landing experience.
- A role-aware workspace for platform admins, tenant admins, managers, authors, and learners.
- A backend service layer for tenant data, module authoring, assessments, certificates, reporting, notifications, audit logging, and AI-assisted content generation.

The repository also contains a benchmark and judge harness at the root for model evaluation. That harness is separate from the product application.

## 2. Core Problem Context

EuclidPro was developed to solve not only the problem of training content creation, but also the practical challenge of training delivery in operational environments.

Many organizations have large, distributed, multilingual workforces working different shifts, locations, roles, and duty schedules. Traditional classroom training is difficult to coordinate because employees are not always available at the same time, removing workers from operations disrupts service delivery, and repeated sessions increase cost and administrative burden.

EuclidPro addresses this by combining AI-assisted training creation with digital delivery, learner access, role-based assignment, assessment, certification, progress tracking, and compliance visibility. This allows organizations to deliver standardized training across different languages, shifts, locations, and user groups without depending entirely on classroom availability.

## 3. Product Vision

The product vision expressed across the architecture and handoff documents is to provide one system that can:

- Author training content.
- Assign and deliver training to learners.
- Track competency and compliance status.
- Issue certificates and manage validity.
- Report on learner, training, and compliance activity.
- Support platform-level governance and tenant-level administration.
- Use AI to accelerate content planning and slide creation while keeping review and control in human hands.

The design intent is not a generic LMS clone. The repository shows a training/compliance platform with strong tenant separation, role-based surface area, and a staged AI fabrication pipeline.

## 4. Current Implementation Status

### Implemented

The repository already contains a substantial amount of working product code.

Implemented areas include:

- Public landing page with branded hero, magnetic logo, login, signup, and turnstile-gated development login.
- Next.js App Router frontend with separate landing, studio, workspace, and application-specific screens.
- Workspace shell with header, sidebar, bottom navigation, toast notifications, RTL support, theme switching, and role-aware navigation.
- Tenant and platform administration screens.
- Manager and learner workspace screens.
- Module management screens for creation, editing, preview, publication, and player viewing.
- Assessment, certificate, report, notification, compliance, profile, and audit screens.
- Backend HTTP API server with tenant-aware routing and validation.
- Multi-tenant PostgreSQL schema using Drizzle ORM.
- AI orchestration foundation for module and slide blueprints.
- Shared Vertex AI service using Google Application Default Credentials.
- Pexels media provider architecture.
- Development login account seeding.
- Outbox processing support.

### Partially Implemented

These areas exist in the codebase and are clearly under active development, but they should still be treated as evolving rather than fully finished product guarantees:

- The AI fabrication pipeline across module, slide, and runtime stages.
- Stage boundary handling between module planning, slide planning, and slide runtime generation.
- Batch and asynchronous generation flows.
- Review / approval loops for AI-generated artifacts.
- Some course authoring flows, which are surfaced in the UI but still map mostly to module-oriented backend entities.
- Advanced reporting drill-down and export workflows.
- Credit-gated AI operations and broader billing / reservation mechanics.

### Planned / Roadmap

The handoff and roadmap documents show these as future or still-expanding capabilities:

- Credit reservation and billing hardening.
- Public API and BI integrations.
- SSO and identity portal.
- Offline mobile downloads.
- Learning paths.
- Multi-channel notifications.
- Gamification.
- Starter content library.
- Full AI fabrication completion and hardening.
- Additional platform administration and white-label controls.

## 5. Frontend Architecture

The frontend is a Next.js 16 App Router application living in `frontend/`.

Key characteristics:

- React 19.
- Tailwind CSS v4.
- ESM TypeScript.
- Separate route groups for landing, studio, and workspace views.
- Modular component structure under `frontend/src/components/`.
- Client-side state for interactive workspace and studio flows.

### Major Frontend Surfaces

The source tree shows these major areas:

- `frontend/app/page.tsx` for the public landing page.
- `frontend/app/studio/page.tsx` for the Studio authoring flow.
- `frontend/app/workspace/page.tsx` for the authenticated workspace.
- `frontend/src/components/app-shell/` for the shared shell.
- `frontend/src/components/platform/` for platform console screens.
- `frontend/src/components/admin/` for tenant admin screens.
- `frontend/src/components/manager/` for manager screens.
- `frontend/src/components/learner/` for learner app screens.
- `frontend/src/components/modules/` for module authoring, editing, preview, and player screens.
- `frontend/src/components/assessments/`, `certificates/`, `reports/`, `notifications/`, `compliance/`, `profile/`, and `audit/` for supporting functional areas.

### Frontend Design and Interaction

The frontend uses:

- A branded landing page with an animated background, magnetic logo, and login protection.
- A workspace shell with collapsible navigation and role-aware menu filtering.
- Theme switching with an isolated dark workspace theme.
- Responsive preview and simulation components for the Studio page.
- Dedicated UI components for intake forms, module review, slide review, and player previews.

## 6. Backend Architecture

The backend is a TypeScript Node service in `backend/` built around:

- Native `http` server handling.
- Drizzle ORM for PostgreSQL access.
- Service / repository boundaries.
- Zod validation for request and output contracts.
- Tenant-scoped request handling.
- Cloudflare Turnstile verification.
- Google Vertex AI integration.
- Pexels media integration.
- Outbox processing.

### Key Backend Capabilities

The backend already exposes routes for:

- Health and readiness checks.
- Development login.
- Media search.
- Module blueprint orchestration.
- Slide blueprint orchestration.
- Slide runtime orchestration.
- Users.
- Master data.
- Compliance.
- Modules.
- Assessments.
- Certificates.
- Reports.
- Notifications.
- Settings.
- Audit.

The backend is not using a heavyweight web framework in the inspected source; it is a custom HTTP server with explicit route handling.

## 7. Database Architecture

The database schema is defined in `backend/src/db/schema.ts` and uses Drizzle Postgres table definitions.

The schema is tenant-centric and includes:

- Tenants.
- Platform users.
- Tenant users.
- Teams.
- Job roles.
- Sites.
- Work areas.
- Competencies.
- Certification rules.
- Competency mappings.
- Compliance records.
- Training modules.
- Module blueprints.
- Slide blueprints.
- Slide runtimes.
- Module slides.
- Module questions.
- Assessment templates.
- Scheduled assessments.
- Certificates.
- Reports.
- Notifications.
- Settings.
- Audit logs.
- Development login accounts.

The repository also contains migration artifacts under `backend/drizzle/`.

### Database Design Notes

- Tenant-owned data is indexed by `tenant_id`.
- Blueprint and runtime artifacts are stored separately from the base module tables.
- Development login accounts are persisted as data, not hardcoded UI state.
- The schema supports both operational data and generated AI artifacts.

## 8. Authentication And Authorization

The auth model is layered rather than flat.

### Implemented

- Cookie-based development session state in the frontend.
- Backend login validation for development accounts.
- Cloudflare Turnstile verification before development login.
- Backend request headers for `x-tenant-id`, `x-user-id`, and `x-user-role`.
- Tenant context enforcement on protected backend routes.
- Role enforcement via helper guards.
- Frontend role-aware navigation filtering.

### Security Controls In Code

- Development auth can be disabled.
- Production mode blocks the development login flow unless explicitly allowed.
- Environment validation rejects invalid or missing config.
- CORS allow-listing is based on configured frontend origins.
- API payloads are validated before handler execution.
- AI output is validated with Zod before persistence.

## 9. Multi-Tenant Design

Multi-tenancy is one of the central architectural concerns in the repository.

### Observed Pattern

- Platform console is cross-tenant and scoped to platform roles.
- Admin workspace is tenant-scoped.
- Manager view is scoped to a population slice of the tenant.
- Learner app is self-scoped.
- Backend queries are always expected to receive tenant context.

### Operational Meaning

- Platform admins can manage tenants and platform-wide controls.
- Tenant admins can manage tenant data, users, settings, courses, and compliance surfaces.
- Managers have a scoped management surface over assigned users and categories.
- Learners only see self-service learning and profile content.

## 10. User Roles

The current navigation and backend schema indicate these major role groups:

- Platform Admin
- Support Agent
- Tenant Admin
- Assessor / Manager
- Author
- Learner

Role-based filtering is already present in the frontend navigation tree and backend guard helpers.

## 11. Module Management

Module management is a major implemented area.

### What Exists

- Module creation screen.
- Module editing screen.
- Module preview/player screen.
- Module publication UI.
- Module list and management UI.
- Backend module CRUD routes.
- Module storage in the database schema.

### Orchestration Support

The backend contains a module orchestrator service that can generate a module blueprint from user input.

That blueprint stage is separate from later slide and runtime generation stages.

### Current Shape

The module system is implemented around:

- Training module records.
- Draft/module version concepts in the architecture docs.
- Generated module blueprints in the database.
- Frontend review flows in Studio.

## 12. Course Management

Course management is visible in the UI, but the backend evidence shows that the persisted data model is still centered primarily around modules and module blueprints.

### What Is Present

- Courses are represented in the frontend navigation and Studio experience.
- Studio intake collects course-level details such as course name, audience, industry, jurisdiction, operational area, complexity, instructions, and reference material.
- The AI orchestration flow generates a module blueprint from that intake.

### Important Caveat

The repository evidence does not show a distinct, fully separate persisted course table as the primary content owner in the inspected schema.

So, for maintainers:

- Course-level intent exists.
- Course-level UX exists.
- Persistent content management is still heavily module-oriented.

That is an important distinction for future architecture work.

## 13. Assessment System

The assessment system is present in both UI and backend schema.

### Implemented

- Scheduled assessment screens.
- Reviewer queue screens.
- Assessment templates screens.
- Backend CRUD routes for scheduled assessments.
- Assessment-related database tables.

### Still Evolving

- More advanced assessment generation and delivery flows.
- Tight integration between generated slide content and assessment planning.
- Final learner assessment runtime behaviors beyond the current CRUD and review surfaces.

## 14. Certificate System

The certificate domain is implemented as a first-class backend and UI area.

### Present

- Certificate overview and registry screens.
- Certificate templates and certificate detail views.
- Backend certificate routes.
- Certificate database tables.
- Service architecture for certificate issuance, renewal, and reminders.

### Status

The certificate system is clearly more than a stub; it exists as an operational part of the platform. The roadmap still suggests growth around automation and compliance coupling.

## 15. Reporting System

Reporting is implemented as a major application area.

### Present

- Reports overview and catalog screens.
- Report detail drawer.
- Generated reports screens.
- Backend report routes.
- Reporting service boundary in the architecture docs.

### Roadmap Direction

The architecture docs call out deeper slide-level drill-down and server-side export behavior as important reporting goals.

## 16. Audit System

Audit logging and audit browsing are both represented.

### Present

- Backend audit logging support.
- Audit routes.
- Audit screens in the frontend.
- Architecture that expects audit trails to be append-only.

### Security Meaning

Audit is not treated as a cosmetic feature. It is part of the control plane for administrative and domain-changing actions.

## 17. Notification System

The notification system exists end to end in the repository.

### Present

- Notification screens in the frontend.
- Backend notification routes.
- Notification service boundary in architecture docs.

### Current Shape

The implementation is aligned with in-app notification handling, with broader channels still described in the roadmap.

## 18. AI Generation Architecture

The AI architecture is one of the most important parts of the repository.

### Implemented Pieces

- Shared Vertex AI service in the backend.
- ADC-based authentication support.
- Environment-driven model selection.
- Module orchestrator service.
- Slide orchestrator service.
- Slide runtime service.
- Stage-based AI contracts.
- Blueprint persistence for generation artifacts.

### Configuration Evidence

The backend environment schema includes:

- `GOOGLE_CLOUD_PROJECT`
- `GOOGLE_CLOUD_LOCATION`
- `VERTEX_AI_MODEL`
- `VERTEX_AI_THINKING_LEVEL`
- `VERTEX_AI_TOP_P`
- `VERTEX_AI_TEMPERATURE`
- Stage-specific fallback model variables

### Product Boundary

The architecture separates:

- Module planning
- Slide planning
- Slide runtime generation
- Media sourcing
- Review and approval

This separation is intentional and is reflected in the services and docs.

## 19. Media And Asset Architecture

The media layer is prepared for later slide enrichment.

### Present

- Media service facade.
- Pexels provider implementation.
- Normalized media asset contracts.
- Media search API route.

### Current Scope

The repository currently supports image search and normalization.

Video retrieval, caching, local download, and slide injection are not the main focus of the inspected implementation and remain future work.

## 20. Security Architecture

Security is implemented across several layers.

### Backend Security

- Turnstile validation for development authentication.
- Strict environment validation on startup.
- Tenant context required for protected routes.
- Role-based route guards.
- CORS origin allow-listing.
- Typed request validation.
- Typed AI output validation.
- Append-only audit logging and outbox processing.

### Frontend Security / Access Control

- Role-aware navigation filtering.
- Workspace selection driven by identity/session state.
- Development login gating.

### Operational Security

- Cloudflare integration is present in the env and auth flow.
- The repo also contains Cloudflare configuration variables and origin certificate-related work in the environment configuration.

## 21. Infrastructure And Deployment

### Frontend

The frontend has its own package, lockfile, Next build script, deploy script, and environment file.

### Backend

The backend has its own package, lockfile, TypeScript build, database migration scripts, seed scripts, smoke test, and outbox worker.

### Root / Platform

The root package is the benchmark and judge harness. It is separate from the application runtime.

### Local Development

The repository includes:

- Docker Compose for PostgreSQL and related local infrastructure.
- Frontend and backend `.env.example` files.
- Live deployment support on the frontend side.

## 22. Repository Structure

- `frontend/` - Next.js application, UI, styles, and client-side workspace logic.
- `backend/` - API server, services, repositories, database schema, auth, media, and AI integrations.
- `Architecture/` - locked architecture contracts for templates, interactions, slide runtime, and related systems.
- `handoff/` - phase-based implementation guidance and product requirements.
- `Test/` - benchmark, judge, and evaluation tooling.
- `branding/` - brand assets.
- `seed/` - seed-related material.
- `ops/` - operational scripts and support material.
- `results/` - generated outputs from benchmark or judge work.

## 23. Development Status

The repository is beyond a bare scaffold. It is a real product implementation with a working frontend, backend, schema, and orchestration foundation.

### Major Completed Features

- Branded public landing page.
- Development login flow with human verification.
- Workspace shell and role-based navigation.
- Platform console and tenant workspace UI.
- Module authoring and player screens.
- Compliance, certificate, report, notification, audit, and settings areas.
- Backend CRUD and orchestration endpoints for major domain objects.
- Database schema for core operational and AI artifacts.
- Shared AI, media, and security scaffolding.

### Partially Implemented Areas

- AI generation pipeline hardening.
- Slide blueprint and runtime generation tuning.
- Studio persistence and resumption nuances.
- Deeper course-vs-module abstraction work.
- Wider reporting and export polish.
- Credit and billing workflow completion.

### Known Gaps

- Some roadmap items remain design-documented rather than fully delivered.
- The content generation pipeline is still under active refinement, especially around prompt/schema alignment and stage boundaries.
- The current codebase clearly supports the orchestration path, but later-stage content/runtime completeness remains a live area of work.

## 24. Roadmap And Planned Capabilities

The roadmap documents describe additional capabilities that are not yet complete in the current codebase:

- Credit reservation and billing.
- SSO / identity portal.
- Offline learning.
- Learning paths.
- Public API and BI integrations.
- Multi-channel notifications.
- Gamification.
- Starter content libraries.
- Further white-label and platform administration features.
- Continued AI fabrication maturation.

The development plan in the handoff material also defines waves and sprint gates for these stages.

## 25. Practical Summary For Maintainers

If you need the shortest accurate description of the repository:

- `frontend/` is a substantial Next.js workspace for public landing, studio, admin, manager, learner, and supporting product screens.
- `backend/` is a tenant-scoped TypeScript Node API with Drizzle/Postgres, AI orchestration, media search, and domain services.
- `Architecture/` and `handoff/` contain the locked contracts and implementation guidance that shape the product.
- The project is actively evolving around the AI fabrication pipeline and later-stage runtime/content delivery.

## 26. Bottom Line

EuclidPro is a real, multi-tenant training platform implementation, not just a prototype.

The repo already includes:

- Usable frontend surfaces.
- Working backend APIs.
- A detailed schema.
- Security and tenancy controls.
- A staged AI content architecture.

The remaining work is mostly in finishing, hardening, and aligning the later orchestration stages and broader platform capabilities described in the roadmap.
