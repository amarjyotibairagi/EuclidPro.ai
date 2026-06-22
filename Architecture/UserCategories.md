# EuclidPro User Categories & Hierarchy

## Overview

EuclidPro is a multi-tenant SaaS platform.

Users exist at two primary levels:

1. Platform Level
2. Tenant Level

---

# Platform Level

## Platform User (PU)

Platform Users are internal EuclidPro personnel.

Examples:

* Platform Owner
* Platform Administrators
* Platform Operations Team
* Platform Support Team

Responsibilities:

* Manage tenants
* Manage platform configuration
* Manage AI configuration
* Manage templates
* Manage knowledge libraries
* Manage platform analytics
* Manage support operations
* Manage governance and audit functions

Platform Users are not enterprise trainees.

Platform Users operate above all tenants.

---

# Tenant Types

There are two tenant categories.

## Demo Enterprise (DE)

Purpose:

* Sales demonstrations
* Customer evaluations
* Internal testing

Characteristics:

* Mimics real enterprise functionality
* Uses same tenant architecture as production tenants
* May contain demo data
* May contain usage restrictions

---

## Enterprise Tenant (EU)

Purpose:

* Actual paying customer organizations

Characteristics:

* Production environment
* Real users
* Real training records
* Real compliance records

---

# Tenant Role Hierarchy

The following roles exist inside both:

* Demo Enterprise (DE)
* Enterprise Tenant (EU)

The role structure is identical.

---

## Tenant Admin (TA)

Highest level tenant role.

Responsibilities:

* Manage tenant settings
* Manage users
* Manage departments
* Manage training programs
* View tenant-wide analytics
* Assign managers
* Configure enterprise-level settings

---

## Tenant Manager (TM)

Mid-level tenant role.

Responsibilities:

* Manage assigned teams
* Assign training
* Monitor learner progress
* Review reports
* Review compliance status

Scope:

* Limited to assigned organizational areas

---

## Tenant User (TU)

End-user / learner role.

Responsibilities:

* Complete assigned training
* Complete assessments
* View progress
* View certificates
* Participate in learning activities

Scope:

* Personal learning environment only

---

# Hierarchy Diagram

Platform User (PU)
│
├── Demo Enterprise (DE)
│   ├── Tenant Admin (TA)
│   ├── Tenant Manager (TM)
│   └── Tenant User (TU)
│
└── Enterprise Tenant (EU)
├── Tenant Admin (TA)
├── Tenant Manager (TM)
└── Tenant User (TU)

---

# Architectural Principles

1. Platform Users exist above all tenants.

2. Demo Enterprises and Enterprise Tenants share the same role structure.

3. Demo Enterprises should reuse the same frontend and backend architecture as Enterprise Tenants whenever possible.

4. Tenant permissions must remain separated from Platform permissions.

5. Tenant Admin, Tenant Manager, and Tenant User permissions are tenant-scoped.

6. Platform User permissions are platform-scoped.

7. Future role additions should extend this hierarchy rather than bypass it.
