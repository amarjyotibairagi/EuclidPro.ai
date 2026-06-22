export type MediaProviderType = "pexels";

export type MediaAssetType = "image" | "video";

export type MediaOrientation = "landscape" | "portrait" | "square";

export interface ImageIntent {
  keywords: string[];
  visualType?: string;
  orientation?: MediaOrientation;
  audience?: string;
  industry?: string;
}

export interface MediaSearchRequest {
  keywords: string[];
  orientation?: MediaOrientation;
  perPage?: number;
  page?: number;
  type?: MediaAssetType;
}

export interface MediaAsset {
  type: MediaAssetType;
  provider: MediaProviderType;
  providerAssetId: string;
  url: string;
  thumbnailUrl: string;
  altText: string;
  photographer?: string;
  photographerUrl?: string;
  width?: number;
  height?: number;
}

export interface MediaSearchResult {
  provider: MediaProviderType;
  query: string;
  page: number;
  perPage: number;
  totalResults?: number;
  assets: MediaAsset[];
}

export interface MediaProvider {
  readonly provider: MediaProviderType;
  searchImages(request: MediaSearchRequest): Promise<MediaSearchResult>;
}

