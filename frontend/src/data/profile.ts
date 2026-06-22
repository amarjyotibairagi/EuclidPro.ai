export interface UserProfile {
  id: string; // references UserRecord.id
  name: string;
  email: string;
  phone: string;
  language: string;
  theme: "Light" | "Dark" | "System";
  timezone: string;
}

export interface UserActivity {
  id: string;
  description: string;
  timestamp: string;
  category: "Security" | "Training" | "Compliance" | "Assessment";
}

export const initialUserProfile: UserProfile = {
  id: "EMP-304", // Dai Jenkins
  name: "Dai Jenkins",
  email: "d.jenkins@euclidpro.local",
  phone: "+1 (555) 304-9912",
  language: "English (US)",
  theme: "Light",
  timezone: "UTC - 05:00 (EST)"
};

export const initialUserActivities: UserActivity[] = [
  {
    id: "act-1",
    description: "Successfully renewed Workplace Safety Essentials certification.",
    timestamp: "2026-06-06 08:31",
    category: "Compliance"
  },
  {
    id: "act-2",
    description: "Completed practical assessment safety checklist review.",
    timestamp: "2026-06-04 10:15",
    category: "Assessment"
  },
  {
    id: "act-3",
    description: "Completed training module: Workplace Safety Essentials.",
    timestamp: "2026-06-03 14:02",
    category: "Training"
  },
  {
    id: "act-4",
    description: "MFA challenge successfully completed from new device IP 192.168.1.189.",
    timestamp: "2026-06-01 08:00",
    category: "Security"
  }
];
