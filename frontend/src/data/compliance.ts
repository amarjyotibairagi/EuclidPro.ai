export interface Competency {
  id: string;
  code: string;
  name: string;
  description: string;
  type: "Core" | "Safety" | "Technical" | "Operational";
  status: "Active" | "Draft" | "Retired";
}

export interface CertificationRule {
  id: string;
  name: string;
  validityPeriodDays: number;
  recertCadenceDays: number;
  preExpiryReminderDays: number[];
  requiredCompetencyIds: string[];
}

export interface CompetencyMapping {
  id: string;
  targetType: "jobRole" | "team" | "site";
  targetId: string; // References jobRoleId, teamId, or siteId
  competencyIds: string[];
  certificationRuleId: string | null; // Optional associated rule
}

export interface UserComplianceRecord {
  id: string;
  userId: string;
  competencyId: string;
  status: "COMPLIANT" | "LAPSING" | "LAPSED" | "UNKNOWN";
  completionDate: string | null;
  expiryDate: string | null;
}

// Initial Competencies
export const initialCompetencies: Competency[] = [
  {
    id: "comp-1",
    code: "COMP-SAF-01",
    name: "Workplace Safety Essentials",
    description: "Covers pre-task checks, hazard controls, and safe working practices across operational environments.",
    type: "Safety",
    status: "Active"
  },
  {
    id: "comp-2",
    code: "COMP-SAF-02",
    name: "Hazard Awareness & Controls",
    description: "Evaluates hazard identification, incident avoidance, fatigue awareness, and safe escalation.",
    type: "Safety",
    status: "Active"
  },
  {
    id: "comp-3",
    code: "COMP-OP-01",
    name: "Equipment and Site Operations",
    description: "Safe use of equipment, controlled work areas, and operational handling procedures.",
    type: "Operational",
    status: "Active"
  },
  {
    id: "comp-4",
    code: "COMP-REG-01",
    name: "Regulatory Compliance Fundamentals",
    description: "Covers policy acknowledgement, recordkeeping, audit readiness, and applicable workplace obligations.",
    type: "Core",
    status: "Active"
  },
  {
    id: "comp-5",
    code: "COMP-TECH-01",
    name: "Equipment Diagnostics",
    description: "Basic inspection, fault reporting, isolation checks, and operational readiness diagnostics.",
    type: "Technical",
    status: "Draft"
  }
];

// Initial Certification Rules
export const initialCertRules: CertificationRule[] = [
  {
    id: "rule-1",
    name: "Workplace Safety Certification",
    validityPeriodDays: 365,
    recertCadenceDays: 30,
    preExpiryReminderDays: [30, 15, 7],
    requiredCompetencyIds: ["comp-1", "comp-2"]
  },
  {
    id: "rule-2",
    name: "Site Operations Authorization",
    validityPeriodDays: 730,
    recertCadenceDays: 60,
    preExpiryReminderDays: [60, 30],
    requiredCompetencyIds: ["comp-3"]
  },
  {
    id: "rule-3",
    name: "Compliance Reviewer Certification",
    validityPeriodDays: 365,
    recertCadenceDays: 30,
    preExpiryReminderDays: [30, 7],
    requiredCompetencyIds: ["comp-4"]
  }
];

// Initial Competency Mappings
export const initialMappings: CompetencyMapping[] = [
  {
    id: "map-1",
    targetType: "jobRole",
    targetId: "jr-1", // Frontline Operator
    competencyIds: ["comp-1", "comp-2"],
    certificationRuleId: "rule-1"
  },
  {
    id: "map-2",
    targetType: "jobRole",
    targetId: "jr-2", // Operations Lead
    competencyIds: ["comp-3"],
    certificationRuleId: "rule-2"
  },
  {
    id: "map-3",
    targetType: "jobRole",
    targetId: "jr-3", // Regulatory Compliance Lead
    competencyIds: ["comp-4"],
    certificationRuleId: "rule-3"
  },
  {
    id: "map-4",
    targetType: "team",
    targetId: "t-1", // Field Operations
    competencyIds: ["comp-1", "comp-2"],
    certificationRuleId: null
  }
];

// Initial User Compliance Records to seed visual matrix status
export const initialUserComplianceRecords: UserComplianceRecord[] = [
  // Thomas Vance (EMP-001) - Job role jr-3 (Compliance Coordinator -> Comp-4)
  {
    id: "ucr-1",
    userId: "EMP-001",
    competencyId: "comp-4",
    status: "COMPLIANT",
    completionDate: "2026-01-20",
    expiryDate: "2027-01-20"
  },
  // Aisha Roberts (EMP-102) - Job role jr-4 (Site Reviewer -> no specific mapping, but safety team)
  {
    id: "ucr-2",
    userId: "EMP-102",
    competencyId: "comp-1",
    status: "COMPLIANT",
    completionDate: "2025-08-15",
    expiryDate: "2026-08-15"
  },
  {
    id: "ucr-3",
    userId: "EMP-102",
    competencyId: "comp-2",
    status: "LAPSING",
    completionDate: "2025-06-15",
    expiryDate: "2026-06-15" // Close to current time 2026-06-06
  },
  // Liam O'Connor (EMP-203) - Job role jr-2 (Operations Lead -> Comp-3)
  {
    id: "ucr-4",
    userId: "EMP-203",
    competencyId: "comp-3",
    status: "COMPLIANT",
    completionDate: "2025-10-01",
    expiryDate: "2027-10-01"
  },
  // Dai Jenkins (EMP-304) - Job role jr-1 & Team t-1 (Frontline Operator -> Comp-1, Comp-2)
  {
    id: "ucr-5",
    userId: "EMP-304",
    competencyId: "comp-1",
    status: "COMPLIANT",
    completionDate: "2026-02-15",
    expiryDate: "2027-02-15"
  },
  {
    id: "ucr-6",
    userId: "EMP-304",
    competencyId: "comp-2",
    status: "LAPSED",
    completionDate: "2025-05-10",
    expiryDate: "2026-05-10" // Lapsed (expired)
  },
  // Chloe Harrison (EMP-305) - Job role jr-1 (Frontline Operator -> Comp-1, Comp-2)
  // Has no entries for comp-1 and comp-2, will fallback to UNKNOWN status
  
  // Arthur Pendelton (EMP-406) - Job role jr-1 (Frontline Operator -> Comp-1, Comp-2)
  {
    id: "ucr-7",
    userId: "EMP-406",
    competencyId: "comp-1",
    status: "LAPSED",
    completionDate: "2024-11-02",
    expiryDate: "2025-11-02"
  },
  {
    id: "ucr-8",
    userId: "EMP-406",
    competencyId: "comp-2",
    status: "LAPSED",
    completionDate: "2024-11-02",
    expiryDate: "2025-11-02"
  }
];
