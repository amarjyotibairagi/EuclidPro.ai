import { z } from "zod/v3";

export const courseLevelSchema = z.enum(["beginner", "intermediate", "advanced"]);

export const CourseModulesSchema = z.object({
  courseTitle: z.string().trim().min(3).max(140),
  audience: z.string().trim().min(3).max(180),
  level: courseLevelSchema,
  modules: z.array(z.object({
    id: z.string().trim().min(2).max(40),
    title: z.string().trim().min(3).max(100),
    objective: z.string().trim().min(10).max(260),
    prerequisites: z.array(z.string().trim().min(1).max(100)).min(0).max(6),
    estimatedMinutes: z.number().int().min(5).max(240),
    learningOutcomes: z.array(z.string().trim().min(8).max(160)).min(3).max(7),
  }).strict()).min(4).max(8),
}).strict();

export const SlideBlueprintSchema = z.object({
  moduleId: z.string().trim().min(2).max(40),
  slides: z.array(z.object({
    index: z.number().int().min(1).max(99),
    type: z.enum(["title", "concept", "example", "exercise", "summary"]),
    heading: z.string().trim().min(3).max(100),
    talkingPoints: z.array(z.string().trim().min(4).max(160)).min(2).max(5),
    needsImage: z.boolean(),
  }).strict()).min(5).max(12),
}).strict();

export const SlideContentSchema = z.object({
  moduleId: z.string().trim().min(2).max(40),
  slideIndex: z.number().int().min(1).max(99),
  heading: z.string().trim().min(3).max(100),
  body: z.string().trim().min(40).max(1800),
  speakerNotes: z.string().trim().min(30).max(1800),
  imageIntent: z.object({
    query: z.string().trim().min(3).max(140),
    orientation: z.enum(["landscape", "portrait", "square"]),
    rationale: z.string().trim().min(10).max(220),
  }).strict().nullable(),
}).strict();

export const VerifySchema = z.object({
  ok: z.boolean(),
  model: z.string().trim().min(3),
  items: z.array(z.string().trim().min(1)).min(2).max(3),
}).strict();

export type CourseModules = z.infer<typeof CourseModulesSchema>;
export type SlideBlueprint = z.infer<typeof SlideBlueprintSchema>;
export type SlideContent = z.infer<typeof SlideContentSchema>;

export type StageId = "1" | "2" | "3";

export const stageSchemas = {
  "1": CourseModulesSchema,
  "2": SlideBlueprintSchema,
  "3": SlideContentSchema,
} as const;
