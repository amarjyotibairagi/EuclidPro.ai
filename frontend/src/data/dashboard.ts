export interface KpiCardData {
  label: string;
  value: string;
  desc: string;
  status: "success" | "info" | "warning";
  trend: "up" | "down";
}

export interface ComplianceSegment {
  name: string;
  value: number;
  count: number;
  color: string;
}

export interface JobRoleBar {
  role: string;
  val: number;
  color: string;
}

export interface HeatmapRow {
  team: string;
  cells: string[];
}

export interface ActivityLog {
  time: string;
  event: string;
  badge: string;
  type: "success" | "warning" | "info";
}

export const kpiCards: KpiCardData[] = [
  {
    label: "Compliance Coverage",
    value: "94.2%",
    desc: "+1.8% vs last month",
    status: "success",
    trend: "up"
  },
  {
    label: "Active Learners",
    value: "1,280",
    desc: "98% attendance index",
    status: "info",
    trend: "up"
  },
  {
    label: "Pending Assessments",
    value: "43",
    desc: "12 reviewers active",
    status: "warning",
    trend: "down"
  },
  {
    label: "Modules Published",
    value: "15",
    desc: "3 in draft status",
    status: "info",
    trend: "up"
  }
];

export const complianceSegments: ComplianceSegment[] = [
  { name: "Compliant", value: 81, count: 1037, color: "var(--color-success)" },
  { name: "Lapsing (Attention)", value: 13.2, count: 169, color: "var(--brand-gold)" },
  { name: "Lapsed (Action Needed)", value: 5.8, count: 74, color: "var(--color-danger)" }
];

export const jobRoleBars: JobRoleBar[] = [
  { role: "Frontline Operators", val: 96, color: "var(--brand-navy)" },
  { role: "Operations Leads", val: 88, color: "var(--brand-teal)" },
  { role: "Safety Coordinators", val: 100, color: "var(--color-success)" },
  { role: "Site Reviewers", val: 78, color: "var(--brand-gold)" }
];

export const heatmapMatrix: HeatmapRow[] = [
  { team: "North Campus A", cells: ["bg-color-success", "bg-color-success", "bg-brand-gold", "bg-color-success", "bg-color-success"] },
  { team: "West Region Support", cells: ["bg-color-success", "bg-color-danger", "bg-color-success", "bg-bg-subtle", "bg-color-success"] },
  { team: "Central Office", cells: ["bg-brand-gold", "bg-color-success", "bg-color-success", "bg-color-success", "bg-color-danger"] },
  { team: "Production Unit", cells: ["bg-color-success", "bg-color-success", "bg-color-success", "bg-color-success", "bg-bg-subtle"] }
];

export const recentActivityLogs: ActivityLog[] = [
  { time: "10 mins ago", event: "TRAINEE 001 completed 'Advanced Hazard Avoidance'", badge: "Passed", type: "success" },
  { time: "1 hour ago", event: "North Campus baseline compliance dropped below 95%", badge: "Warning", type: "warning" },
  { time: "3 hours ago", event: "Tenant Admin updated Rule: 'Workplace Safety Certification'", badge: "Config", type: "info" },
  { time: "Yesterday", event: "Audit log compiled by platform reviewer", badge: "Audit", type: "info" }
];
