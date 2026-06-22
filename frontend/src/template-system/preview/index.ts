import type { TemplatePreviewItem, TemplatePreviewMetadata } from "../types";

export type TemplatePreviewData = TemplatePreviewMetadata;

export const createPreviewData = (
  title: string,
  body?: string,
  image?: string,
  items?: TemplatePreviewItem[],
  additionalData?: Partial<TemplatePreviewMetadata>
): TemplatePreviewData => {
  return {
    previewTitle: title,
    previewBody: body,
    previewImage: image,
    previewItems: items,
    ...additionalData,
  };
};
