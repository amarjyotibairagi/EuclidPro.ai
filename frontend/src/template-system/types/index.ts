export type PlaceholderType = "text" | "media" | "list" | "array" | "icon";

export type ValidationRuleId =
  | "TitleRequired"
  | "Max80Characters"
  | "Max350Characters"
  | "Max300Characters"
  | "Max250Characters"
  | "Max200Characters"
  | "Max150Characters"
  | "Max100Characters"
  | "Max50Characters"
  | "Max40Characters"
  | "Max120Characters"
  | "Max400Characters"
  | "Max5Items"
  | "Max4Items"
  | "Max3Items"
  | "Min2Items"
  | "Max6Steps"
  | "Min3Steps"
  | "AltTextRequired"
  | "UniqueMatches"
  | "UniqueOrderingIndices"
  | "AtLeastOneOptimalPath"
  | "AtLeastOneCorrectOption";

export type ThemeTokenRequirement =
  | "BACKGROUND_PRIMARY"
  | "BACKGROUND_SECONDARY"
  | "BACKGROUND_CARD"
  | "TEXT_PRIMARY"
  | "TEXT_SECONDARY"
  | "TEXT_ITALIC"
  | "ACCENT_PRIMARY"
  | "BORDER_PRIMARY"
  | "BORDER_CARD"
  | "SHADOW_PRIMARY"
  | "SUCCESS"
  | "WARNING"
  | "ERROR";

export interface ViewportSupport {
  portrait: string;
  landscape: string;
}

export interface PlaceholderDefinition {
  id: string;
  type: PlaceholderType;
  required: boolean;
  multipleAllowed: boolean;
  maxChars?: number;
  minItems?: number;
  maxItems?: number;
  validationRules?: string;
  itemProperties?: Record<string, unknown>;
}

export type TemplatePreviewItem = Record<string, string | number | boolean | undefined>;

export interface TemplatePreviewMetadata {
  previewTitle: string;
  previewBody?: string;
  previewImage?: string;
  previewItems?: TemplatePreviewItem[];
  previewCaption?: string;
  previewIcon?: string;
  previewLeftImage?: string;
  previewRightImage?: string;
  previewSidebarTitle?: string;
  previewSidebarBody?: string;
  previewQuote?: string;
  previewCitation?: string;
  previewContext?: string;
  previewCommentary?: string;
  previewFeedbackSuccess?: string;
  previewFeedbackFail?: string;
  leftHeader?: string;
  leftBody?: string;
  leftMediaUrl?: string;
  leftMediaAlt?: string;
  leftMediaCaption?: string;
  leftIcon?: string;
  rightHeader?: string;
  rightBody?: string;
  rightMediaUrl?: string;
  rightMediaAlt?: string;
  rightMediaCaption?: string;
  rightIcon?: string;
  [key: string]: string | number | boolean | TemplatePreviewItem[] | undefined;
}

export interface ThemeTokenConfig {
  themeIndependence: boolean;
  expectedTokens: ThemeTokenRequirement[];
}

export interface LearningTemplateDefinition {
  id: string;
  name: string;
  category: string;
  version: string;
  description: string;
  supportedViewports: ViewportSupport;
  supportedThemes: ThemeTokenConfig;
  placeholders: PlaceholderDefinition[];
  validationReferences: ValidationRuleId[];
  previewMetadata: TemplatePreviewMetadata;
}

export type InteractionState =
  | "Initial"
  | "Selected"
  | "Submitted"
  | "Correct"
  | "Incorrect"
  | "Review"
  | "Unmatched"
  | "Matched"
  | "KeySelected"
  | "Reordered State"
  | "Optimal Path"
  | "Suboptimal Path";

export interface EducationalPurpose {
  useCases: string[];
  supportedTypes: string[];
}

export interface PlayerMetadata {
  runtimeRequirements: string[];
  statePersistence: string[];
  completionRequirements: string[];
  retryBehavior: string;
}

export interface InteractionTemplateDefinition {
  id: string;
  name: string;
  category: string;
  version: string;
  description: string;
  educationalPurpose: EducationalPurpose;
  supportedViewports: ViewportSupport;
  placeholders: PlaceholderDefinition[];
  validationRules: ValidationRuleId[];
  interactionStates: InteractionState[];
  previewMetadata: TemplatePreviewMetadata;
  playerMetadata: PlayerMetadata;
}

export interface T1SingleFocusContent {
  title: string;
  body: string;
  mediaUrl?: string;
  mediaAlt?: string;
  mediaCaption?: string;
  icon?: string;
}

export interface T2ListItem {
  id?: string;
  title?: string;
  body: string;
  icon?: string;
}

export interface T2ListContent {
  title: string;
  introText?: string;
  items: T2ListItem[];
}

export interface T3ComparisonContent {
  title: string;
  leftHeader: string;
  leftBody: string;
  leftMediaUrl?: string;
  leftMediaAlt?: string;
  leftMediaCaption?: string;
  leftIcon?: string;
  rightHeader: string;
  rightBody: string;
  rightMediaUrl?: string;
  rightMediaAlt?: string;
  rightMediaCaption?: string;
  rightIcon?: string;
}

export interface T4ProcessStep {
  label: string;
  title: string;
  body: string;
}

export interface T4ProcessContent {
  title: string;
  steps: T4ProcessStep[];
}

export interface T5VisualFocusContent {
  title: string;
  mediaUrl: string;
  mediaAlt?: string;
  mediaCaption?: string;
  sidebarTitle?: string;
  sidebarBody: string;
}

export interface T6ApplicationContent {
  title: string;
  quote: string;
  citation?: string;
  context: string;
  commentary: string;
}

export interface IT1Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface IT1SelectionContent {
  question: string;
  options: IT1Option[];
  feedbackSuccess: string;
  feedbackFail: string;
}

export interface IT2Pair {
  id: string;
  key: string;
  value: string;
}

export interface IT2MatchingContent {
  question: string;
  pairs: IT2Pair[];
  feedbackSuccess?: string;
  feedbackFail?: string;
}

export interface IT3Item {
  id: string;
  text: string;
  correctOrderIndex: number;
}

export interface IT3OrderingContent {
  question: string;
  items: IT3Item[];
  feedbackSuccess?: string;
  feedbackFail?: string;
}

export interface IT4Choice {
  id: string;
  text: string;
  outcomeText: string;
  isOptimal: boolean;
}

export interface IT4ScenarioDecisionContent {
  question: string;
  body?: string;
  mediaUrl?: string;
  choices: IT4Choice[];
}

