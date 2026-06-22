import { LearningTemplateDefinition, InteractionTemplateDefinition } from "./types";
import { LearningTemplates } from "./registry/learning-templates";
import { InteractionTemplates } from "./registry/interaction-templates";

export * from "./types";
export * from "./constants";
export * from "./validation";
export * from "./preview";
export * from "./renderers/learning/T1SingleFocusRenderer";
export * from "./renderers/learning/T2ListRenderer";
export * from "./renderers/learning/T3ComparisonRenderer";
export * from "./renderers/learning/T4ProcessRenderer";
export * from "./renderers/learning/T5VisualFocusRenderer";
export * from "./renderers/learning/T6ApplicationRenderer";
export * from "./renderers/interaction/IT1SelectionRenderer";
export * from "./renderers/interaction/IT2MatchingRenderer";
export * from "./renderers/interaction/IT3OrderingRenderer";
export * from "./renderers/interaction/IT4ScenarioDecisionRenderer";
export * from "./themes/theme-types";
export * from "./themes/theme-registry";
export * from "./themes/theme-tokens";
export * from "./themes/artifact-registry";
export * from "./themes/BackgroundArtifactLayer";

/**
 * Returns a list of all registered learning templates (T1 through T6).
 */
export const getLearningTemplates = (): LearningTemplateDefinition[] => {
  return Object.values(LearningTemplates);
};

/**
 * Returns a list of all registered interaction templates (IT1 through IT4).
 */
export const getInteractionTemplates = (): InteractionTemplateDefinition[] => {
  return Object.values(InteractionTemplates);
};

/**
 * Retrieves a learning template by its unique ID (e.g. 'T1').
 * Returns undefined if no template is found.
 */
export const getTemplateById = (id: string): LearningTemplateDefinition | undefined => {
  return LearningTemplates[id];
};

/**
 * Retrieves an interaction template by its unique ID (e.g. 'IT1').
 * Returns undefined if no interaction template is found.
 */
export const getInteractionById = (id: string): InteractionTemplateDefinition | undefined => {
  return InteractionTemplates[id];
};
