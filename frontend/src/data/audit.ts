export interface AuditEvent {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  module: "Admin" | "Compliance" | "Assessments" | "Certificates" | "Reports" | "System";
  action: string;
  severity: "Info" | "Warning" | "Critical";
  entityName: string;
  beforeValue?: string;
  afterValue?: string;
  ipAddress: string;
  device: string;
}

export const initialAuditEvents: AuditEvent[] = [
  {
    id: "evt-1",
    timestamp: "2026-06-06 09:12:45",
    actorId: "EMP-001",
    actorName: "Thomas Vance",
    module: "Admin",
    action: "USER_STATUS_CHANGE",
    severity: "Warning",
    entityName: "Chloe Harrison",
    beforeValue: "Status: Active",
    afterValue: "Status: Deactivated",
    ipAddress: "192.168.1.144",
    device: "Chrome / Linux Desktop"
  },
  {
    id: "evt-2",
    timestamp: "2026-06-06 08:31:02",
    actorId: "EMP-002",
    actorName: "Aisha Roberts",
    module: "Certificates",
    action: "CERTIFICATE_RENEWAL",
    severity: "Info",
    entityName: "Dai Jenkins - Workplace Safety Essentials",
    beforeValue: "Expiry: 2026-01-20 (Expired)",
    afterValue: "Expiry: 2027-01-20 (Active)",
    ipAddress: "192.168.1.189",
    device: "Safari / macOS Tablet"
  },
  {
    id: "evt-3",
    timestamp: "2026-06-05 16:40:11",
    actorId: "EMP-001",
    actorName: "Thomas Vance",
    module: "Compliance",
    action: "COMPETENCY_MAPPING_CREATE",
    severity: "Info",
    entityName: "Site Operations Authorization -> Equipment Operations",
    beforeValue: "",
    afterValue: "Mapping ID: map-302, Scope: Global",
    ipAddress: "192.168.1.144",
    device: "Chrome / Linux Desktop"
  },
  {
    id: "evt-4",
    timestamp: "2026-06-05 11:22:19",
    actorId: "EMP-001",
    actorName: "Thomas Vance",
    module: "Compliance",
    action: "SAFETY_RULE_DELETED",
    severity: "Critical",
    entityName: "Rule 44 - Restricted Zone Certification Requirement",
    beforeValue: "Rule: Active, Assigned: Grade 2 Operators",
    afterValue: "Rule: Deleted",
    ipAddress: "192.168.1.144",
    device: "Chrome / Linux Desktop"
  },
  {
    id: "evt-5",
    timestamp: "2026-06-04 15:00:30",
    actorId: "SYS-AUTO",
    actorName: "System Authority",
    module: "System",
    action: "BACKUP_TRIGGERED",
    severity: "Info",
    entityName: "Tenant Database Snapshot",
    beforeValue: "",
    afterValue: "Snapshot: DB-SNAP-20260604, Size: 412 MB",
    ipAddress: "127.0.0.1",
    device: "Internal Daemon"
  },
  {
    id: "evt-6",
    timestamp: "2026-06-03 14:22:50",
    actorId: "EMP-002",
    actorName: "Aisha Roberts",
    module: "Reports",
    action: "REPORT_EXPORTED",
    severity: "Info",
    entityName: "Overdue Recertifications Alert List - CSV",
    beforeValue: "",
    afterValue: "File ID: gen-rep-2, Size: 412 KB",
    ipAddress: "192.168.1.189",
    device: "Safari / macOS Tablet"
  }
];
