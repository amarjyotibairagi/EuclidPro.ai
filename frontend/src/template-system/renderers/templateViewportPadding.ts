export type TemplateViewportSize = "mobile" | "tablet" | "pc";

export function getTemplateViewportPadding(
  viewportSize: TemplateViewportSize,
  mobilePadding = "p-2.5 md:p-6"
) {
  return viewportSize === "mobile" ? mobilePadding : "py-[10cqh] px-[10cqw]";
}
