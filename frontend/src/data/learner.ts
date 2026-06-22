export interface AssignedTraining {
  id: string;
  learnerId: string;
  moduleId: string;
  moduleTitle: string;
  dueDate: string;
  progressPercentage: number;
  status: "Not Started" | "In Progress" | "Completed";
  assignedBy?: string;
  assignedAt?: string;
}

export const initialAssignedTraining: AssignedTraining[] = [
  {
    id: "trn-1",
    learnerId: "EMP-304",
    moduleId: "mod-1",
    moduleTitle: "Workplace Safety & Hazard Control",
    dueDate: "2026-06-05",
    progressPercentage: 100,
    status: "Completed",
    assignedBy: "EMP-001",
    assignedAt: "2026-05-01"
  },
  {
    id: "trn-2",
    learnerId: "EMP-304",
    moduleId: "mod-2",
    moduleTitle: "Policy Compliance & Recordkeeping",
    dueDate: "2026-06-25",
    progressPercentage: 65,
    status: "In Progress",
    assignedBy: "EMP-102",
    assignedAt: "2026-05-20"
  },
  {
    id: "trn-3",
    learnerId: "EMP-305",
    moduleId: "mod-3",
    moduleTitle: "Equipment Safety & Basic Diagnostics",
    dueDate: "2026-07-15",
    progressPercentage: 0,
    status: "Not Started",
    assignedBy: "EMP-001",
    assignedAt: "2026-06-01"
  }
];
