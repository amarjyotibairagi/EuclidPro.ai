import type { z } from "zod/v3";
import { courseLevelSchema } from "./schemas.js";

export type CourseFixture = {
  caseId: string;
  title: string;
  domain: string;
  audience: string;
  level: z.infer<typeof courseLevelSchema>;
  constraints: string;
};

const rows: Array<Omit<CourseFixture, "caseId">> = [
  { title: "Work at Height Safety for Construction Teams", domain: "construction compliance", audience: "site supervisors and workers", level: "advanced", constraints: "Qatar setting, scaffolds, permits, rescue planning, mixed literacy workforce." },
  { title: "Cybersecurity Awareness for Finance Staff", domain: "technical compliance", audience: "bank operations employees", level: "intermediate", constraints: "Phishing, data handling, incident reporting, practical examples." },
  { title: "Inclusive Leadership Essentials", domain: "soft skills", audience: "new managers", level: "beginner", constraints: "Short workshop, respectful feedback, bias interruption." },
  { title: "Creative Briefing for Brand Campaigns", domain: "creative operations", audience: "marketing coordinators", level: "intermediate", constraints: "Ambiguous stakeholders, brand voice, review cycles." },
  { title: "Confined Space Entry Controls", domain: "industrial safety", audience: "maintenance technicians", level: "advanced", constraints: "Permit workflow, atmospheric testing, attendants, emergency response." },
  { title: "Data Privacy for Healthcare Front Desk Teams", domain: "privacy compliance", audience: "clinic reception employees", level: "beginner", constraints: "Patient data, phone disclosures, visitor situations." },
  { title: "Forklift Pedestrian Interface Safety", domain: "warehouse safety", audience: "warehouse associates", level: "intermediate", constraints: "Traffic plans, blind corners, spotters, near-miss reporting." },
  { title: "Prompt Writing for Internal AI Assistants", domain: "technical productivity", audience: "business analysts", level: "intermediate", constraints: "No sensitive data, iterative prompting, structured outputs." },
  { title: "Anti-Bribery Controls in Procurement", domain: "ethics compliance", audience: "procurement officers", level: "advanced", constraints: "Vendor gifts, conflicts, approvals, suspicious invoices." },
  { title: "Customer De-escalation Basics", domain: "soft skills", audience: "frontline service agents", level: "beginner", constraints: "Angry customers, empathy, boundaries, escalation triggers." },
  { title: "Electrical Lockout Tagout", domain: "technical safety", audience: "plant electricians", level: "advanced", constraints: "Energy isolation, verification, group LOTO, handover." },
  { title: "Remote Team Communication Habits", domain: "workplace effectiveness", audience: "hybrid project teams", level: "beginner", constraints: "Async updates, meeting hygiene, escalation norms." },
  { title: "Food Allergen Cross-Contact Prevention", domain: "food safety", audience: "restaurant kitchen teams", level: "intermediate", constraints: "Prep surfaces, labeling, guest communication, cleaning." },
  { title: "Secure Code Review for Web APIs", domain: "technical security", audience: "backend developers", level: "advanced", constraints: "AuthZ, injection, secrets, logging, threat modeling." },
  { title: "Incident Command for Facility Emergencies", domain: "emergency management", audience: "facility response team", level: "advanced", constraints: "Roles, communication, drills, handoffs." },
  { title: "Sales Discovery Calls", domain: "sales enablement", audience: "junior account executives", level: "intermediate", constraints: "Qualification, pain discovery, note quality, next steps." },
  { title: "Manual Handling and Ergonomics", domain: "occupational health", audience: "retail stockroom workers", level: "beginner", constraints: "Lifting, team carries, fatigue, reporting discomfort." },
  { title: "Laboratory Chemical Spill Response", domain: "lab safety", audience: "research assistants", level: "advanced", constraints: "SDS, PPE, spill kits, escalation, waste." },
  { title: "Project Risk Register Management", domain: "project management", audience: "project coordinators", level: "intermediate", constraints: "Risk scoring, owners, mitigations, review cadence." },
  { title: "Copyright Basics for Social Media Teams", domain: "legal compliance", audience: "content creators", level: "beginner", constraints: "Images, music, attribution, licensing, approvals." },
  { title: "Crane Lift Planning Fundamentals", domain: "construction safety", audience: "lifting supervisors", level: "advanced", constraints: "Load charts, ground conditions, exclusion zones, signaling." },
  { title: "Quality Control Sampling in Manufacturing", domain: "manufacturing quality", audience: "quality inspectors", level: "intermediate", constraints: "Sampling plans, defects, records, escalation." },
  { title: "Onboarding Mentors for New Hires", domain: "people operations", audience: "team mentors", level: "beginner", constraints: "First week support, boundaries, feedback loops." },
  { title: "Cloud Cost Hygiene", domain: "technical finance", audience: "DevOps engineers", level: "intermediate", constraints: "Tagging, idle resources, budgets, anomaly response." },
  { title: "Hazardous Waste Segregation", domain: "environmental compliance", audience: "site waste handlers", level: "advanced", constraints: "Labeling, storage compatibility, manifests, inspections." },
  { title: "Interviewing Skills for Hiring Managers", domain: "talent acquisition", audience: "department managers", level: "intermediate", constraints: "Structured interviews, legal questions, scorecards." },
  { title: "Basic Financial Controls for Nonprofits", domain: "finance governance", audience: "program leads", level: "beginner", constraints: "Approvals, receipts, segregation, grant restrictions." },
  { title: "Machine Guarding Awareness", domain: "industrial safety", audience: "production operators", level: "intermediate", constraints: "Fixed guards, interlocks, bypass risks, stop-work." },
  { title: "Crisis Communications for Schools", domain: "communications", audience: "school administrators", level: "advanced", constraints: "Parent updates, media, internal facts, rumor control." },
  { title: "Retail Loss Prevention Basics", domain: "retail operations", audience: "store associates", level: "beginner", constraints: "Observation, safety, reporting, non-confrontation." },
  { title: "Medical Device Complaint Handling", domain: "regulated quality", audience: "customer quality specialists", level: "advanced", constraints: "MDR triage, documentation, timelines, escalation." },
  { title: "Agile Sprint Planning", domain: "product delivery", audience: "cross-functional product squads", level: "intermediate", constraints: "Capacity, acceptance criteria, dependency handling." },
  { title: "Basics of Color Theory for Designers", domain: "creative skills", audience: "junior designers", level: "beginner", constraints: "Contrast, harmony, accessibility, brand application." },
  { title: "Excavation and Trenching Safety", domain: "construction compliance", audience: "civil works teams", level: "advanced", constraints: "Soil, shoring, access, water, inspections." },
  { title: "Performance Coaching Conversations", domain: "leadership", audience: "line managers", level: "intermediate", constraints: "Evidence, goals, empathy, follow-up." },
  { title: "API Rate Limiting Design", domain: "technical architecture", audience: "platform engineers", level: "advanced", constraints: "Abuse control, quotas, burst behavior, observability." },
  { title: "Cash Handling for Small Retail Shops", domain: "retail finance", audience: "cashiers", level: "beginner", constraints: "Till counts, refunds, deposits, fraud signals." },
  { title: "Bloodborne Pathogens Awareness", domain: "health and safety", audience: "cleaning staff", level: "intermediate", constraints: "Exposure controls, PPE, disposal, reporting." },
  { title: "Responsible Use of Generative AI", domain: "AI governance", audience: "all employees", level: "intermediate", constraints: "Confidentiality, verification, bias, acceptable use." },
  { title: "Root Cause Analysis with 5 Whys", domain: "quality improvement", audience: "operations supervisors", level: "beginner", constraints: "Incident examples, avoid blame, corrective actions." },
  { title: "Advanced Negotiation for Enterprise Sales", domain: "sales", audience: "senior account directors", level: "advanced", constraints: "Procurement pressure, concessions, legal handoffs." },
  { title: "Respiratory Protection Program Basics", domain: "safety compliance", audience: "EHS coordinators", level: "advanced", constraints: "Fit tests, cartridge selection, medical clearance." },
  { title: "Storyboarding Explainer Videos", domain: "creative production", audience: "motion designers", level: "intermediate", constraints: "Narrative beats, timing, shot notes, revision." },
  { title: "Diversity Data Handling", domain: "HR compliance", audience: "HR analysts", level: "advanced", constraints: "Sensitive data, aggregation, consent, retention." },
  { title: "First Aid Kit Inspection", domain: "workplace safety", audience: "office safety wardens", level: "beginner", constraints: "Monthly checklist, expiry dates, replenishment." },
  { title: "Kubernetes Incident Triage", domain: "technical operations", audience: "SRE team", level: "advanced", constraints: "Pods, logs, rollbacks, escalation, postmortems." },
  { title: "Public Speaking Confidence", domain: "communication", audience: "early-career professionals", level: "beginner", constraints: "Anxiety, structure, rehearsal, audience connection." },
  { title: "Pharmaceutical Cold Chain Handling", domain: "regulated logistics", audience: "logistics coordinators", level: "advanced", constraints: "Temperature excursions, records, packaging, release." },
  { title: "Sustainable Procurement Basics", domain: "sustainability", audience: "buyers", level: "intermediate", constraints: "Supplier screening, lifecycle thinking, claims evidence." },
  { title: "Museum Artifact Handling", domain: "cultural operations", audience: "museum volunteers", level: "intermediate", constraints: "Gloves, transport, condition notes, environmental risks." },
];

export const fixtures: CourseFixture[] = rows.map((row, index) => ({
  caseId: `case-${String(index + 1).padStart(3, "0")}`,
  ...row,
}));
