import { ValidationRuleId } from "../types";

export interface ValidationRuleMetadata {
  id: ValidationRuleId;
  name: string;
  description: string;
  type: "presence" | "length" | "count" | "uniqueness" | "custom";
  constraintValue?: unknown;
}

export const ValidationRegistry: Record<ValidationRuleId, ValidationRuleMetadata> = {
  TitleRequired: {
    id: "TitleRequired",
    name: "Title Required",
    description: "Slide title placeholder is mandatory and cannot be empty.",
    type: "presence",
  },
  Max80Characters: {
    id: "Max80Characters",
    name: "Maximum 80 Characters",
    description: "Text field length must be less than or equal to 80 characters.",
    type: "length",
    constraintValue: 80,
  },
  Max350Characters: {
    id: "Max350Characters",
    name: "Maximum 350 Characters",
    description: "Paragraph length must be less than or equal to 350 characters.",
    type: "length",
    constraintValue: 350,
  },
  Max300Characters: {
    id: "Max300Characters",
    name: "Maximum 300 Characters",
    description: "Text field length must be less than or equal to 300 characters.",
    type: "length",
    constraintValue: 300,
  },
  Max250Characters: {
    id: "Max250Characters",
    name: "Maximum 250 Characters",
    description: "Description length must be less than or equal to 250 characters.",
    type: "length",
    constraintValue: 250,
  },
  Max200Characters: {
    id: "Max200Characters",
    name: "Maximum 200 Characters",
    description: "Introductory context length must be less than or equal to 200 characters.",
    type: "length",
    constraintValue: 200,
  },
  Max150Characters: {
    id: "Max150Characters",
    name: "Maximum 150 Characters",
    description: "Question text length must be less than or equal to 150 characters.",
    type: "length",
    constraintValue: 150,
  },
  Max100Characters: {
    id: "Max100Characters",
    name: "Maximum 100 Characters",
    description: "Caption or step label length must be less than or equal to 100 characters.",
    type: "length",
    constraintValue: 100,
  },
  Max50Characters: {
    id: "Max50Characters",
    name: "Maximum 50 Characters",
    description: "Item title or label length must be less than or equal to 50 characters.",
    type: "length",
    constraintValue: 50,
  },
  Max40Characters: {
    id: "Max40Characters",
    name: "Maximum 40 Characters",
    description: "Comparison header length must be less than or equal to 40 characters.",
    type: "length",
    constraintValue: 40,
  },
  Max120Characters: {
    id: "Max120Characters",
    name: "Maximum 120 Characters",
    description: "Choice or option length must be less than or equal to 120 characters.",
    type: "length",
    constraintValue: 120,
  },
  Max400Characters: {
    id: "Max400Characters",
    name: "Maximum 400 Characters",
    description: "Visual sidebar text length must be less than or equal to 400 characters.",
    type: "length",
    constraintValue: 400,
  },
  Min2Items: {
    id: "Min2Items",
    name: "Minimum 2 Items",
    description: "List must contain at least 2 elements.",
    type: "count",
    constraintValue: 2,
  },
  Max5Items: {
    id: "Max5Items",
    name: "Maximum 5 Items",
    description: "List capacity is capped at 5 elements.",
    type: "count",
    constraintValue: 5,
  },
  Max4Items: {
    id: "Max4Items",
    name: "Maximum 4 Items",
    description: "List capacity is capped at 4 elements.",
    type: "count",
    constraintValue: 4,
  },
  Max3Items: {
    id: "Max3Items",
    name: "Maximum 3 Items",
    description: "List capacity is capped at 3 elements.",
    type: "count",
    constraintValue: 3,
  },
  Min3Steps: {
    id: "Min3Steps",
    name: "Minimum 3 Steps",
    description: "Process timeline must contain at least 3 sequence nodes.",
    type: "count",
    constraintValue: 3,
  },
  Max6Steps: {
    id: "Max6Steps",
    name: "Maximum 6 Steps",
    description: "Process timeline is capped at a maximum of 6 sequence nodes.",
    type: "count",
    constraintValue: 6,
  },
  AltTextRequired: {
    id: "AltTextRequired",
    name: "Alt Text Required",
    description: "Media visual assets must possess non-empty alternate accessibility text.",
    type: "presence",
  },
  UniqueMatches: {
    id: "UniqueMatches",
    name: "Unique Matching Pairs",
    description: "Pair mappings must map keys uniquely to values with no duplicates.",
    type: "uniqueness",
  },
  UniqueOrderingIndices: {
    id: "UniqueOrderingIndices",
    name: "Unique Ordering Mappings",
    description: "Sequence steps must have unique correct order indices from 0 to N-1.",
    type: "uniqueness",
  },
  AtLeastOneOptimalPath: {
    id: "AtLeastOneOptimalPath",
    name: "Optimal Choice Exists",
    description: "Situational scenarios must have at least one choice marked as optimal.",
    type: "presence",
  },
  AtLeastOneCorrectOption: {
    id: "AtLeastOneCorrectOption",
    name: "Correct Option Exists",
    description: "Questions must have at least one option marked as correct.",
    type: "presence",
  },
};

export const getValidationRule = (id: ValidationRuleId): ValidationRuleMetadata => {
  return ValidationRegistry[id];
};
