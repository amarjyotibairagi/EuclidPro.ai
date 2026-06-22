export interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  category: "Compliance" | "Assessment" | "Certificate" | "Report" | "System";
  priority: "Low" | "Normal" | "High" | "Critical";
  status: "Unread" | "Read" | "Archived";
  timestamp: string;
  recipientId: string;
  actionLabel?: string;
  actionUrl?: string;
}

export interface NotificationRule {
  id: string;
  eventTrigger: string;
  channels: ("In-App" | "Email" | "SMS")[];
  enabled: boolean;
  recipientRole: string;
}

export const initialNotifications: NotificationRecord[] = [
  {
    id: "notif-1",
    title: "Critical Compliance Gap Detected",
    body: "Learner Dai Jenkins is missing the mandatory Workplace Safety Essentials certification required for North Campus operations.",
    category: "Compliance",
    priority: "Critical",
    status: "Unread",
    timestamp: "2026-06-06 08:30",
    recipientId: "EMP-001", // Admin/Manager
    actionLabel: "View Registry",
    actionUrl: "workspace=admin_workspace&page=ad_certificates"
  },
  {
    id: "notif-2",
    title: "Assessment Request Pending Review",
    body: "A practical safety check assessment for Arthur Pendelton has been submitted and is waiting for your evaluation.",
    category: "Assessment",
    priority: "High",
    status: "Unread",
    timestamp: "2026-06-05 14:15",
    recipientId: "EMP-001",
    actionLabel: "Open Queue",
    actionUrl: "workspace=admin_workspace&page=courses"
  },
  {
    id: "notif-3",
    title: "Certificate Issued Successfully",
    body: "Workplace Safety Certification has been successfully issued to Dai Jenkins after checklist completion verification.",
    category: "Certificate",
    priority: "Normal",
    status: "Read",
    timestamp: "2026-06-04 10:00",
    recipientId: "EMP-001"
  },
  {
    id: "notif-4",
    title: "Weekly Compliance Summary Ready",
    body: "Your automated Workforce Compliance Summary PDF report has finished compiling and is ready for download.",
    category: "Report",
    priority: "Normal",
    status: "Unread",
    timestamp: "2026-06-06 00:05",
    recipientId: "EMP-001",
    actionLabel: "View Archive",
    actionUrl: "workspace=admin_workspace&page=ad_reports"
  },
  {
    id: "notif-5",
    title: "Platform Maintenance Completed",
    body: "EuclidPro database optimization and tenant schema upgrades have been completed successfully. No downtime was recorded.",
    category: "System",
    priority: "Low",
    status: "Archived",
    timestamp: "2026-06-01 02:00",
    recipientId: "EMP-001"
  },
  {
    id: "notif-6",
    title: "Audit Log Export Initiated",
    body: "An administrator has requested a full system audit log export covering the period May 2026 - June 2026.",
    category: "System",
    priority: "Low",
    status: "Read",
    timestamp: "2026-06-03 16:45",
    recipientId: "EMP-001"
  }
];

export const initialNotificationRules: NotificationRule[] = [
  {
    id: "rule-1",
    eventTrigger: "On Certification Expiry (30 Days)",
    channels: ["In-App", "Email"],
    enabled: true,
    recipientRole: "Learner & Manager"
  },
  {
    id: "rule-2",
    eventTrigger: "On Assessment Filed for Review",
    channels: ["In-App", "Email"],
    enabled: true,
    recipientRole: "Assessor Manager"
  },
  {
    id: "rule-3",
    eventTrigger: "On Compliance Standard Configuration Change",
    channels: ["In-App", "Email", "SMS"],
    enabled: true,
    recipientRole: "Tenant Admin"
  },
  {
    id: "rule-4",
    eventTrigger: "Daily Platform Audit Trail Digest",
    channels: ["Email"],
    enabled: false,
    recipientRole: "Security Officer"
  }
];
