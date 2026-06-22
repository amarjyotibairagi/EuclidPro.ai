export interface Slide {
  id: string;
  title: string;
  body: string;
  templateId: string;
  mediaType: "image" | "video" | "none";
  mediaUrl: string;
  speakerNotes: string;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string; // matches one of the options
  explanation: string;
}

export interface TrainingModule {
  id: string;
  title: string;
  description: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  language: string; // Source language
  languagesEnabled: string[]; // Translated languages
  owner: string;
  version: string;
  lastUpdated: string;
  slides: Slide[];
  questions: Question[];
  passMarks: number;
  totalMarks: number;
  targetAudience?: string;
  industrySector?: string;
  jurisdiction?: string;
  workArea?: string;
  complexityLevel?: string;
  creatorInstructions?: string;
  referenceDocuments?: string[];
}

export const initialModules: TrainingModule[] = [
  {
    id: "mod-1",
    title: "Workplace Safety & Hazard Control",
    description: "Crucial safety procedures, access controls, and visual hazard awareness protocols on site.",
    status: "PUBLISHED",
    language: "en",
    languagesEnabled: ["en", "ar", "ur"],
    owner: "Liam O'Connor",
    version: "v1.0.0",
    lastUpdated: "2026-05-12",
    passMarks: 16,
    totalMarks: 20,
    slides: [
      {
        id: "slide-1-1",
        title: "Introduction to Site Hazard Management",
        body: "Operational sites are dynamic environments with people, equipment, and time-sensitive activity. Every worker should inspect their area before beginning assigned tasks.",
        templateId: "title_hero",
        mediaType: "image",
        mediaUrl: "/images/hazard_intro.jpg",
        speakerNotes: "Welcome everyone to hazard control. Make sure to stress pre-task checks."
      },
      {
        id: "slide-1-2",
        title: "Key Safety Checklist",
        body: "Maintain clear communication in shared work areas. Keep movement controlled in restricted areas. Wear the required personal protective equipment for your site.",
        templateId: "checklist",
        mediaType: "none",
        mediaUrl: "",
        speakerNotes: "Stress controlled movement, clear communication, and PPE checks."
      },
      {
        id: "slide-1-3",
        title: "Emergency Warning Protocols",
        body: "In the event of a spill, equipment fault, or blocked access point, immediately trigger the site escalation procedure and coordinate with the responsible area lead.",
        templateId: "warning_caution",
        mediaType: "video",
        mediaUrl: "/videos/emergency_spill.mp4",
        speakerNotes: "Demonstrate where emergency contacts and local shutdown instructions are shown on a site map."
      }
    ],
    questions: [
      {
        id: "q-1-1",
        question: "What should workers do before beginning tasks in a shared operational area?",
        options: ["Skip the check if the area looks quiet", "Inspect the area and confirm local controls", "Wait for another team to report hazards", "Begin immediately to save time"],
        correctAnswer: "Inspect the area and confirm local controls",
        explanation: "Shared operational areas require a pre-task check so hazards and local controls are understood before work begins."
      },
      {
        id: "q-1-2",
        question: "Which PPE rule should be followed?",
        options: ["Use whichever PPE is nearby", "Use the PPE required by the local site control", "Use PPE only for inspections", "Skip PPE for short tasks"],
        correctAnswer: "Use the PPE required by the local site control",
        explanation: "PPE requirements vary by task and area, so the local site control must be followed."
      }
    ]
  },
  {
    id: "mod-2",
    title: "Policy Compliance & Recordkeeping",
    description: "Detailed walkthrough of policy acknowledgement, recordkeeping obligations, and audit-ready evidence.",
    status: "DRAFT",
    language: "en",
    languagesEnabled: ["en"],
    owner: "Aisha Roberts",
    version: "v1.1.0-draft",
    lastUpdated: "2026-06-02",
    passMarks: 10,
    totalMarks: 10,
    slides: [
      {
        id: "slide-2-1",
        title: "Policy Scope and Local Rules",
        body: "Every learner must understand which policies apply to their role, location, and assigned work area before starting regulated tasks.",
        templateId: "legal_definition_hero",
        mediaType: "image",
        mediaUrl: "/images/policy_scope.jpg",
        speakerNotes: "Remind learners that policy scope depends on role, site, and assigned responsibilities."
      },
      {
        id: "slide-2-2",
        title: "Evidence and Recordkeeping",
        body: "Ensure completion records, acknowledgements, and exception notes are captured before work is marked compliant.",
        templateId: "process_steps",
        mediaType: "none",
        mediaUrl: "",
        speakerNotes: "Explain how completion evidence supports audits and renewal decisions."
      }
    ],
    questions: [
      {
        id: "q-2-1",
        question: "What should be captured before a regulated task is marked compliant?",
        options: ["Only the learner name", "Completion evidence and acknowledgement", "A verbal confirmation only", "Nothing if the manager approves"],
        correctAnswer: "Completion evidence and acknowledgement",
        explanation: "Audit-ready training depends on completion evidence, acknowledgement, and any exception notes."
      }
    ]
  },
  {
    id: "mod-3",
    title: "Equipment Safety & Basic Diagnostics",
    description: "Operational diagnostics focusing on safe inspection, issue escalation, and readiness checks.",
    status: "DRAFT",
    language: "en",
    languagesEnabled: ["en", "ur"],
    owner: "Dai Jenkins",
    version: "v0.9.0-draft",
    lastUpdated: "2026-05-28",
    passMarks: 8,
    totalMarks: 10,
    slides: [
      {
        id: "slide-3-1",
        title: "Equipment Readiness Checks",
        body: "Confirm equipment is safe to use, verify any warning indicators, and log faults before proceeding with assigned work.",
        templateId: "process_steps",
        mediaType: "image",
        mediaUrl: "/images/equipment_check.jpg",
        speakerNotes: "Demonstrate how to document a failed readiness check and escalate it to the area lead."
      }
    ],
    questions: [
      {
        id: "q-3-1",
        question: "What should happen when equipment fails a readiness check?",
        options: ["Continue if the task is urgent", "Log the issue and escalate before use", "Ask another learner to try it", "Clear the warning without reporting"],
        correctAnswer: "Log the issue and escalate before use",
        explanation: "Failed readiness checks must be recorded and escalated before the equipment is used."
      }
    ]
  }
];

export const templatesCatalog = [
  { id: "title_hero", name: "Title Hero Slide" },
  { id: "legal_definition_hero", name: "Legal Definition Split" },
  { id: "checklist", name: "Checklist / Bullet Deck" },
  { id: "process_steps", name: "Process Step Layout" },
  { id: "warning_caution", name: "Warning & Caution Block" }
];
