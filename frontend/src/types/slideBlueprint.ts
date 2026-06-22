export type SlideBlueprintStatus =
  | "GENERATING"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "FAILED";

export type SlideType = "learning" | "interaction";

export type LearningTemplateId = "T1" | "T2" | "T3" | "T4" | "T5" | "T6";
export type InteractionTemplateId = "IT1" | "IT2" | "IT3" | "IT4";
export type TemplateId = LearningTemplateId | InteractionTemplateId;

export type Importance = "critical" | "high" | "medium" | "low";

export type ScenarioGroup =
  | "Information"
  | "Explanation"
  | "Process"
  | "Visual"
  | "Application"
  | "Behaviour"
  | "Reinforcement"
  | "Interaction"
  | "Assessment";

export interface ImageIntent {
  binding?: string;
  required: boolean;
  keywords: string[];
  description: string;
  style: string;
  orientation: "landscape" | "portrait" | "square" | "wide" | "any";
}

export interface IconIntent {
  binding?: string;
  keywords: string[];
  category:
    | "conceptual" | "safety" | "process" | "compliance" | "action"
    | "navigation" | "status" | "industry" | "object";
  style: "outline" | "filled" | "duotone" | "line" | "solid";
}

export interface AssessmentCoverage {
  topic: string;
  importance: Importance;
  coverageReason: string;
}

export interface SlideBlueprintItem {
  slideId: string;
  moduleId: string;
  topicId: string;
  slideSequence: number;
  slideType: SlideType;
  templateId: TemplateId;
  suggestedTemplateId?: TemplateId;
  title: string;
  slideTitle?: string;
  learningPoint: string;
  learningImportance: Importance;
  contentIntent: string;
  content: Record<string, never>;
  imageIntent: ImageIntent[];
  iconIntent: IconIntent[];
  assessmentCoverage: AssessmentCoverage[];
  mandatoryCoverage?: string[];
  context?: {
    moduleName: string;
    topicTitle: string;
    industry?: string;
    jurisdiction?: string;
    targetAudience?: string;
    operationalArea?: string;
    complexityLevel?: string;
  };
  scenarioGroup: ScenarioGroup;
  interactionRequired?: boolean;
  interactionGoal: string | null;
  processStepHints?: string[];
}

export interface SlideBlueprintDetail {
  slideBlueprintId: string;
  moduleBlueprintId: string;
  status: SlideBlueprintStatus;
  totalSlideCount: number | null;
  slides: SlideBlueprintItem[] | null;
  generationCount: number;
  failureMessage?: string | null;
  progress?: {
    totalBatches: number;
    completedBatches: number;
    activeBatches: number;
    completedBatchIds: string[];
    activeBatchIds: string[];
    failedBatchIds: string[];
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface SlideBlueprintEdit {
  slideId: string;
  title: string;
  learningPoint: string;
  contentIntent: string;
  learningImportance: Importance;
}
