import type { CourseFixture } from "./fixtures.js";
import type { CourseModules, SlideBlueprint } from "./schemas.js";

export function stage1Prompt(input: CourseFixture): string {
  return [
    "Create a training-course module plan as strict JSON only.",
    "Return 4 to 8 modules. Each module must have at least 3 learning outcomes.",
    "Make the structure practical, non-overlapping, and appropriate for the stated difficulty.",
    "Input:",
    JSON.stringify(input, null, 2),
  ].join("\n\n");
}

export function stage2Prompt(input: CourseFixture, course: CourseModules): string {
  const module = course.modules[0];
  return [
    "Create a slide blueprint for exactly one module as strict JSON only.",
    "Return 5 to 12 slides. Use concise headings and 2 to 5 talking points per slide.",
    "Balance title, concept, example, exercise, and summary slides where appropriate.",
    "Course input:",
    JSON.stringify(input, null, 2),
    "Selected module:",
    JSON.stringify(module, null, 2),
  ].join("\n\n");
}

export function stage3Prompt(input: CourseFixture, course: CourseModules, blueprint: SlideBlueprint): string {
  const slide = blueprint.slides.find((candidate) => candidate.type !== "title") || blueprint.slides[0];
  return [
    "Create final learner-facing content for exactly one slide as strict JSON only.",
    "The body field must be markdown. If the slide does not need an image, set imageIntent to null.",
    "When imageIntent is non-null, use a Pexels-style search query that is concrete and useful.",
    "Course input:",
    JSON.stringify(input, null, 2),
    "Course module:",
    JSON.stringify(course.modules[0], null, 2),
    "Slide blueprint:",
    JSON.stringify({ moduleId: blueprint.moduleId, slide }, null, 2),
  ].join("\n\n");
}

export function systemInstruction(stageLabel: string): string {
  return [
    `You are a strict structured-output generator for EuclidPro benchmark ${stageLabel}.`,
    "Return only JSON matching the provided schema.",
    "Do not include markdown fences, commentary, explanations, or extra keys.",
    "Prefer complete required fields, valid enum values, and array lengths within schema bounds.",
  ].join(" ");
}
