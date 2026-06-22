export interface Team {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface JobRole {
  id: string;
  title: string;
  code: string;
  grade: string;
}

export interface Site {
  id: string;
  name: string;
  code: string;
  assignmentType: "PRIMARY_SITE";
  address: string;
}

export interface WorkArea {
  id: string;
  name: string;
  code: string;
  assignmentType: "WORK_AREA";
  region: string;
}

export interface UserRecord {
  id: string; // Employee ID (uniquely identifies user)
  name: string;
  email: string;
  role: "TENANT_ADMIN" | "AUTHOR" | "ASSESSOR_MANAGER" | "LEARNER";
  status: "Active" | "Pending" | "Deactivated";
  jobRoleId: string;
  siteId: string; // Primary site
  workAreaId: string; // Assigned work area
  teamId: string;
  dateCreated: string;
}

// Seed initial Master Data
export const initialTeams: Team[] = [
  { id: "t-1", name: "Field Operations", code: "FOPS-01", description: "Frontline operational workforce group" },
  { id: "t-2", name: "Facilities & Site Support", code: "FSS-02", description: "Site readiness, facilities support, and local coordination" },
  { id: "t-3", name: "Quality & Compliance", code: "QCO-03", description: "Policy governance, compliance review, and audit support" },
  { id: "t-4", name: "Equipment & Technical Services", code: "ETS-04", description: "Equipment checks, technical support, and maintenance readiness" }
];

export const initialJobRoles: JobRole[] = [
  { id: "jr-1", title: "Frontline Operator", code: "FOP-G3", grade: "Grade 3" },
  { id: "jr-2", title: "Operations Lead", code: "OPS-G2", grade: "Grade 2" },
  { id: "jr-3", title: "Compliance Coordinator", code: "CCO-G4", grade: "Grade 4" },
  { id: "jr-4", title: "Site Reviewer", code: "SRV-G3", grade: "Grade 3" }
];

export const initialSites: Site[] = [
  { id: "site-1", name: "North Campus", code: "SITE-NTH", assignmentType: "PRIMARY_SITE", address: "North Campus, Building A" },
  { id: "site-2", name: "West Region Site", code: "SITE-WST", assignmentType: "PRIMARY_SITE", address: "West Region Operations Center" },
  { id: "site-3", name: "Central Office", code: "SITE-CTR", assignmentType: "PRIMARY_SITE", address: "Central Office, Main Building" }
];

export const initialWorkAreas: WorkArea[] = [
  { id: "area-1", name: "Production Floor", code: "AREA-PRD", assignmentType: "WORK_AREA", region: "Operations" },
  { id: "area-2", name: "Customer Operations Area", code: "AREA-COP", assignmentType: "WORK_AREA", region: "Service Delivery" },
  { id: "area-3", name: "Administration & Support", code: "AREA-ADM", assignmentType: "WORK_AREA", region: "Corporate Services" }
];

// Seed initial Users
export const initialUsers: UserRecord[] = [
  {
    id: "EMP-001",
    name: "Thomas Vance",
    email: "t.vance@euclidpro.local",
    role: "TENANT_ADMIN",
    status: "Active",
    jobRoleId: "jr-3",
    siteId: "site-3",
    workAreaId: "area-3",
    teamId: "t-3",
    dateCreated: "2026-01-15"
  },
  {
    id: "EMP-102",
    name: "Aisha Roberts",
    email: "a.roberts@euclidpro.local",
    role: "ASSESSOR_MANAGER",
    status: "Active",
    jobRoleId: "jr-4",
    siteId: "site-1",
    workAreaId: "area-1",
    teamId: "t-3",
    dateCreated: "2026-02-10"
  },
  {
    id: "EMP-203",
    name: "Liam O'Connor",
    email: "l.oconnor@euclidpro.local",
    role: "AUTHOR",
    status: "Active",
    jobRoleId: "jr-2",
    siteId: "site-2",
    workAreaId: "area-2",
    teamId: "t-2",
    dateCreated: "2026-03-01"
  },
  {
    id: "EMP-304",
    name: "Dai Jenkins",
    email: "d.jenkins@euclidpro.local",
    role: "LEARNER",
    status: "Active",
    jobRoleId: "jr-1",
    siteId: "site-1",
    workAreaId: "area-1",
    teamId: "t-1",
    dateCreated: "2026-03-24"
  },
  {
    id: "EMP-305",
    name: "Chloe Harrison",
    email: "c.harrison@euclidpro.local",
    role: "LEARNER",
    status: "Pending",
    jobRoleId: "jr-1",
    siteId: "site-2",
    workAreaId: "area-2",
    teamId: "t-1",
    dateCreated: "2026-04-12"
  },
  {
    id: "EMP-406",
    name: "Arthur Pendelton",
    email: "a.pendelton@euclidpro.local",
    role: "LEARNER",
    status: "Deactivated",
    jobRoleId: "jr-1",
    siteId: "site-3",
    workAreaId: "area-3",
    teamId: "t-4",
    dateCreated: "2025-11-02"
  }
];
