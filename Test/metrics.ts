import type { CourseModules, SlideBlueprint, SlideContent, StageId } from "./schemas.js";

export type FieldCheck = {
  field: string;
  passed: boolean;
};

function nonEmpty(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export function fieldChecks(stage: StageId, parsed: unknown): FieldCheck[] {
  if (!parsed || typeof parsed !== "object") {
    return [{ field: "root.object", passed: false }];
  }

  if (stage === "1") {
    const value = parsed as Partial<CourseModules>;
    const modules = Array.isArray(value.modules) ? value.modules : [];
    return [
      { field: "courseTitle.nonEmpty", passed: nonEmpty(value.courseTitle) },
      { field: "audience.nonEmpty", passed: nonEmpty(value.audience) },
      { field: "level.enum", passed: ["beginner", "intermediate", "advanced"].includes(String(value.level)) },
      { field: "modules.count.4-8", passed: modules.length >= 4 && modules.length <= 8 },
      { field: "modules.requiredStrings", passed: modules.every((m) => nonEmpty(m.id) && nonEmpty(m.title) && nonEmpty(m.objective)) },
      { field: "modules.learningOutcomes.min3", passed: modules.every((m) => Array.isArray(m.learningOutcomes) && m.learningOutcomes.length >= 3) },
      { field: "modules.estimatedMinutes.intRange", passed: modules.every((m) => Number.isInteger(m.estimatedMinutes) && m.estimatedMinutes >= 5 && m.estimatedMinutes <= 240) },
    ];
  }

  if (stage === "2") {
    const value = parsed as Partial<SlideBlueprint>;
    const slides = Array.isArray(value.slides) ? value.slides : [];
    return [
      { field: "moduleId.nonEmpty", passed: nonEmpty(value.moduleId) },
      { field: "slides.count.5-12", passed: slides.length >= 5 && slides.length <= 12 },
      { field: "slides.type.enum", passed: slides.every((s) => ["title", "concept", "example", "exercise", "summary"].includes(String(s.type))) },
      { field: "slides.heading.nonEmpty", passed: slides.every((s) => nonEmpty(s.heading)) },
      { field: "slides.talkingPoints.2-5", passed: slides.every((s) => Array.isArray(s.talkingPoints) && s.talkingPoints.length >= 2 && s.talkingPoints.length <= 5) },
      { field: "slides.needsImage.boolean", passed: slides.every((s) => typeof s.needsImage === "boolean") },
    ];
  }

  const value = parsed as Partial<SlideContent>;
  const imageIntent = value.imageIntent as SlideContent["imageIntent"] | undefined;
  return [
    { field: "moduleId.nonEmpty", passed: nonEmpty(value.moduleId) },
    { field: "slideIndex.int", passed: Number.isInteger(value.slideIndex) },
    { field: "heading.nonEmpty", passed: nonEmpty(value.heading) },
    { field: "body.markdown.nonEmpty", passed: nonEmpty(value.body) },
    { field: "speakerNotes.nonEmpty", passed: nonEmpty(value.speakerNotes) },
    { field: "imageIntent.nullOrObject", passed: imageIntent === null || (typeof imageIntent === "object" && imageIntent !== undefined) },
    { field: "imageIntent.orientation.enum", passed: imageIntent === null || ["landscape", "portrait", "square"].includes(String(imageIntent?.orientation)) },
    { field: "imageIntent.query.nonEmpty", passed: imageIntent === null || nonEmpty(imageIntent?.query) },
  ];
}

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[index];
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
