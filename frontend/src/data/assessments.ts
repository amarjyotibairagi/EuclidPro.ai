export interface AssessmentTemplate {
  id: string;
  title: string;
  description: string;
  associatedCompetencyIds: string[];
  maxScore: number;
  passMark: number;
  checklistItems: string[];
}

export interface ScheduledAssessment {
  id: string;
  templateId: string;
  learnerId: string; // References UserRecord.id
  reviewerId: string | null; // References UserRecord.id (Reviewer)
  status: "Scheduled" | "In Progress" | "Reviewing" | "Completed" | "Overdue";
  scheduledDate: string;
  completedDate?: string;
  score?: number;
  comments?: string;
  checklistResults: Record<string, boolean>; // checklistItem index -> checked status
  evidenceUrl?: string; // Optional simulated attachment name
}

export interface Reviewer {
  id: string;
  name: string;
  email: string;
  activeAssignmentsCount: number;
}

export const initialAssessmentTemplates: AssessmentTemplate[] = [
  {
    id: "temp-1",
    title: "Workplace Safety & Hazard Control Assessment",
    description: "On-site practical evaluation of risk controls, hazard reporting, and PPE compliance.",
    associatedCompetencyIds: ["comp-1", "comp-2"],
    maxScore: 100,
    passMark: 80,
    checklistItems: [
      "Verifies correct Personal Protective Equipment (PPE) for the designated work area.",
      "Conducts pre-task inspection of shared operational space.",
      "Correctly identifies and logs simulated site hazards.",
      "Demonstrates appropriate escalation path for high-risk findings.",
      "Verifies understanding of local site emergency exits and safety plans."
    ]
  },
  {
    id: "temp-2",
    title: "Equipment & Technical Diagnostics Audit",
    description: "Practical assessment of equipment readiness inspection, fault reporting, and fault isolation checks.",
    associatedCompetencyIds: ["comp-3", "comp-5"],
    maxScore: 50,
    passMark: 40,
    checklistItems: [
      "Performs systematic equipment inspection sequence.",
      "Logs warning indicators and correctly interprets fault codes.",
      "Safely performs isolation and lockout-tagout procedures.",
      "Documents checklist diagnostics in compliance format."
    ]
  },
  {
    id: "temp-3",
    title: "Regulatory Policy & Audit Readiness Assessment",
    description: "Evaluates learner understanding of policy acknowledgement rules, recordkeeping, and audit compliance.",
    associatedCompetencyIds: ["comp-4"],
    maxScore: 100,
    passMark: 85,
    checklistItems: [
      "Verifies completion logs and audit trails.",
      "Provides valid documentation for compliance exception requests.",
      "Accurately explains the policy renewal timeline and requirements."
    ]
  }
];

export const initialScheduledAssessments: ScheduledAssessment[] = [
  {
    id: "asm-1",
    templateId: "temp-1",
    learnerId: "EMP-304", // Dai Jenkins
    reviewerId: "EMP-102", // Aisha Roberts
    status: "Reviewing",
    scheduledDate: "2026-05-15",
    checklistResults: {
      "0": true,
      "1": true,
      "2": true,
      "3": false,
      "4": true
    },
    evidenceUrl: "safety_walkthrough_checklist.pdf"
  },
  {
    id: "asm-2",
    templateId: "temp-2",
    learnerId: "EMP-305", // Chloe Harrison
    reviewerId: null,
    status: "Scheduled",
    scheduledDate: "2026-06-12",
    checklistResults: {}
  },
  {
    id: "asm-3",
    templateId: "temp-3",
    learnerId: "EMP-304", // Dai Jenkins
    reviewerId: "EMP-001", // Thomas Vance
    status: "Completed",
    scheduledDate: "2026-04-20",
    completedDate: "2026-04-22",
    score: 90,
    comments: "Demonstrated thorough knowledge of exception logs. Quick and complete compliance walkthrough.",
    checklistResults: {
      "0": true,
      "1": true,
      "2": true
    },
    evidenceUrl: "regulatory_acknowledgement_signed.pdf"
  },
  {
    id: "asm-4",
    templateId: "temp-1",
    learnerId: "EMP-406", // Arthur Pendelton
    reviewerId: null,
    status: "Overdue",
    scheduledDate: "2026-05-01",
    checklistResults: {}
  },
  {
    id: "asm-5",
    templateId: "temp-2",
    learnerId: "EMP-304", // Dai Jenkins
    reviewerId: "EMP-102", // Aisha Roberts
    status: "In Progress",
    scheduledDate: "2026-06-02",
    checklistResults: {
      "0": true,
      "1": false
    }
  }
];

export const initialReviewers: Reviewer[] = [
  { id: "EMP-102", name: "Aisha Roberts", email: "a.roberts@euclidpro.local", activeAssignmentsCount: 2 },
  { id: "EMP-001", name: "Thomas Vance", email: "t.vance@euclidpro.local", activeAssignmentsCount: 1 }
];
