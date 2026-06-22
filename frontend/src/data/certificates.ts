export interface CertificateTemplate {
  id: string;
  title: string;
  description: string;
  associatedCompetencyId: string;
  validityPeriodDays: number;
}

export interface IssuedCertificate {
  id: string;
  templateId: string;
  learnerId: string; // References UserRecord.id
  learnerName: string;
  competencyName: string;
  issuerName: string;
  issueDate: string;
  expiryDate: string;
  status: "Active" | "Expiring" | "Expired" | "Revoked";
  verificationCode: string;
}

export const initialCertificateTemplates: CertificateTemplate[] = [
  {
    id: "cert-temp-1",
    title: "Workplace Safety Certification",
    description: "Confirms verification of core safety checklist items, hazard controls, and safe operational practices.",
    associatedCompetencyId: "comp-1",
    validityPeriodDays: 365
  },
  {
    id: "cert-temp-2",
    title: "Site Operations Authorization",
    description: "Granted upon successful practical verification of equipment safety and controlled site area diagnostics.",
    associatedCompetencyId: "comp-3",
    validityPeriodDays: 730
  },
  {
    id: "cert-temp-3",
    title: "Compliance Reviewer Credentials",
    description: "Issued to verified assessors and administrators validating regulatory policy awareness and audit readiness.",
    associatedCompetencyId: "comp-4",
    validityPeriodDays: 365
  }
];

export const initialIssuedCertificates: IssuedCertificate[] = [
  {
    id: "cert-1",
    templateId: "cert-temp-1",
    learnerId: "EMP-304", // Dai Jenkins
    learnerName: "Dai Jenkins",
    competencyName: "Workplace Safety Essentials",
    issuerName: "Aisha Roberts",
    issueDate: "2026-01-20",
    expiryDate: "2027-01-20",
    status: "Active",
    verificationCode: "EUC-304-SAF-90"
  },
  {
    id: "cert-2",
    templateId: "cert-temp-2",
    learnerId: "EMP-304", // Dai Jenkins
    learnerName: "Dai Jenkins",
    competencyName: "Equipment and Site Operations",
    issuerName: "Aisha Roberts",
    issueDate: "2025-10-01",
    expiryDate: "2027-10-01",
    status: "Active",
    verificationCode: "EUC-304-OP-88"
  },
  {
    id: "cert-3",
    templateId: "cert-temp-3",
    learnerId: "EMP-001", // Thomas Vance
    learnerName: "Thomas Vance",
    competencyName: "Regulatory Compliance Fundamentals",
    issuerName: "System Authority",
    issueDate: "2025-06-15",
    expiryDate: "2026-06-15", // Close to expiry (Expiring)
    status: "Expiring",
    verificationCode: "EUC-001-REG-94"
  },
  {
    id: "cert-4",
    templateId: "cert-temp-1",
    learnerId: "EMP-406", // Arthur Pendelton
    learnerName: "Arthur Pendelton",
    competencyName: "Workplace Safety Essentials",
    issuerName: "Thomas Vance",
    issueDate: "2024-11-02",
    expiryDate: "2025-11-02", // Expired
    status: "Expired",
    verificationCode: "EUC-406-SAF-45"
  },
  {
    id: "cert-5",
    templateId: "cert-temp-2",
    learnerId: "EMP-305", // Chloe Harrison
    learnerName: "Chloe Harrison",
    competencyName: "Equipment and Site Operations",
    issuerName: "Aisha Roberts",
    issueDate: "2026-03-01",
    expiryDate: "2028-03-01",
    status: "Revoked",
    verificationCode: "EUC-305-OP-02"
  }
];
