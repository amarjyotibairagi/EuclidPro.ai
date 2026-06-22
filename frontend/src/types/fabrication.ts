export type FabricationStatus =
  | "INTAKE_COMPLETE"
  | "CURRICULUM_GENERATING"
  | "CURRICULUM_REVIEW"
  | "CURRICULUM_APPROVED"
  | "CONTENT_GENERATING"
  | "CONTENT_REVIEW"
  | "CONTENT_APPROVED"
  | "ASSET_SOURCING"
  | "COMPILING"
  | "DRAFT_READY"
  | "FAILED"
  | "WAITING_FOR_PROVIDER";

export interface IntakeFormInput {
  title: string;
  targetCompetencyIds?: string[];
  jurisdiction?: string;
  industry?: string;
  targetAudience?: string;
  operationalArea?: string;
  complexityLevel?: "Foundation" | "Intermediate" | "Advanced" | "Expert";
  orgRequirements?: string;
  creatorInstructions?: string;
  referenceMaterial?: string;
  estimatedDurationMinutes?: number;
}

export interface ModuleBlueprintTopic {
  topicId: string;
  title: string;
  purpose: string;
  learningOutcome: string;
  estimatedMinutes: number;
  priority: "critical" | "high" | "medium" | "low";
  mandatoryCoverageRefs: string[];
}

export interface ModuleBlueprintCoverage {
  coverageId: string;
  title: string;
  coverageType: "competency" | "regulation" | "organization" | "context" | "reference";
  description: string;
  reason: string;
  sourceReference: string;
  priority: "critical" | "high" | "medium" | "low";
}

export interface ModuleBlueprint {
  blueprintId?: string;
  moduleName: string;
  moduleSummary: string;
  topics: ModuleBlueprintTopic[];
  moduleBoundary: {
    inScope: string[];
    outOfScope: string[];
    assumptions: string[];
  };
  mandatoryCoverage: ModuleBlueprintCoverage[];
  context: {
    industry: string;
    jurisdiction: string;
    targetAudience?: string;
    operationalArea?: string;
    complexityLevel?: "Foundation" | "Intermediate" | "Advanced" | "Expert";
    estimatedDurationMinutes: number;
    competencyContext: Array<{
      id: string;
      name: string;
      description?: string | null;
      category?: string;
      level?: string;
    }>;
    referenceSummary?: string;
  };
  organizationRequirements: {
    rawRequirements?: string;
    appliedRequirements: string[];
    constraints: string[];
    terminologyGuidance: string[];
  };
}

export interface SubModuleOutline {
  subModuleId: string;
  title: string;
  learningObjective: string;
  estimatedMinutes: number;
  slideCount: number;
  regulationReferences: string[];
}

export interface CurriculumOutline {
  curriculumId: string;
  totalEstimatedMinutes: number;
  subModules: SubModuleOutline[];
}

export interface SubModuleEdit {
  subModuleId: string;
  title: string;
  learningObjective: string;
  estimatedMinutes: number;
}

export interface FabricationRequestDetail {
  requestId: string;
  title: string;
  status: FabricationStatus;
  createdAt: string;
  curriculum: CurriculumOutline | null;
  blueprint?: ModuleBlueprint;
}
