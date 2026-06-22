export interface ReportTemplate {
  id: string;
  title: string;
  description: string;
  category: "Compliance" | "Assessment" | "Training" | "Audit";
  defaultFormat: "PDF" | "CSV" | "Excel";
}

export interface GeneratedReport {
  id: string;
  templateId: string;
  title: string;
  category: string;
  generatedDate: string;
  status: "Completed" | "Pending" | "Failed";
  ownerName: string;
  format: "PDF" | "CSV" | "Excel";
  fileSize: string;
}

export const initialReportTemplates: ReportTemplate[] = [
  {
    id: "rep-temp-1",
    title: "Workforce Compliance Summary Report",
    description: "A high-level summary of overall organizational competency compliance rates, segmented by Job Role and Site.",
    category: "Compliance",
    defaultFormat: "PDF"
  },
  {
    id: "rep-temp-2",
    title: "Overdue Certification Alert List",
    description: "Lists all learners whose certification validity periods have elapsed, requiring immediate renewal.",
    category: "Compliance",
    defaultFormat: "CSV"
  },
  {
    id: "rep-temp-3",
    title: "Assessment Queue Metrics",
    description: "Detailed breakdown of pending, active, and completed reviewer queue workloads and completion scores.",
    category: "Assessment",
    defaultFormat: "Excel"
  },
  {
    id: "rep-temp-4",
    title: "Platform Activity Audit Trail",
    description: "Gathers event-log records from tenant configurations, safety rule modifications, and admin actions.",
    category: "Audit",
    defaultFormat: "PDF"
  }
];

export const initialGeneratedReports: GeneratedReport[] = [
  {
    id: "gen-rep-1",
    templateId: "rep-temp-1",
    title: "Workforce Compliance Summary Report - Q2",
    category: "Compliance",
    generatedDate: "2026-06-05",
    status: "Completed",
    ownerName: "Thomas Vance",
    format: "PDF",
    fileSize: "2.4 MB"
  },
  {
    id: "gen-rep-2",
    templateId: "rep-temp-2",
    title: "Overdue Certification Alert List - June 2026",
    category: "Compliance",
    generatedDate: "2026-06-01",
    status: "Completed",
    ownerName: "Aisha Roberts",
    format: "CSV",
    fileSize: "412 KB"
  },
  {
    id: "gen-rep-3",
    templateId: "rep-temp-3",
    title: "Assessment Queue Metrics - Live Run",
    category: "Assessment",
    generatedDate: "2026-06-06",
    status: "Pending",
    ownerName: "Thomas Vance",
    format: "Excel",
    fileSize: "0 KB"
  },
  {
    id: "gen-rep-4",
    templateId: "rep-temp-4",
    title: "Platform Activity Audit Trail - System Backup",
    category: "Audit",
    generatedDate: "2026-05-15",
    status: "Completed",
    ownerName: "System Automation",
    format: "PDF",
    fileSize: "14.8 MB"
  }
];
