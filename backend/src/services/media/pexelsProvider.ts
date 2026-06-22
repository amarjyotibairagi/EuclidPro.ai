import { env } from "../../config/env.js";
import { MediaServiceError } from "./mediaErrors.js";
import {
  MediaAsset,
  MediaProvider,
  MediaSearchRequest,
  MediaSearchResult,
} from "./types.js";

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  alt?: string;
  photographer?: string;
  photographer_url?: string;
  url?: string;
  src?: {
    original?: string;
    large2x?: string;
    large?: string;
    medium?: string;
    small?: string;
    portrait?: string;
    landscape?: string;
    tiny?: string;
  };
}

interface PexelsSearchResponse {
  page: number;
  per_page: number;
  total_results?: number;
  photos?: PexelsPhoto[];
}

function normalizePerPage(value: number | undefined) {
  if (!value) return 12;
  return Math.min(Math.max(value, 1), 40);
}

function normalizePage(value: number | undefined) {
  if (!value) return 1;
  return Math.max(value, 1);
}

function buildQuery(keywords: string[]) {
  return keywords.map((keyword) => keyword.trim()).filter(Boolean).join(" ");
}

function toMediaAsset(photo: PexelsPhoto): MediaAsset {
  return {
    type: "image",
    provider: "pexels",
    providerAssetId: String(photo.id),
    url: photo.src?.large2x || photo.src?.large || photo.src?.original || photo.url || "",
    thumbnailUrl: photo.src?.medium || photo.src?.small || photo.src?.tiny || photo.src?.large || "",
    altText: photo.alt || "Pexels image result",
    photographer: photo.photographer,
    photographerUrl: photo.photographer_url,
    width: photo.width,
    height: photo.height,
  };
}

export class PexelsProvider implements MediaProvider {
  readonly provider = "pexels" as const;

  async searchImages(request: MediaSearchRequest): Promise<MediaSearchResult> {
    if (!env.pexelsApiKey) {
      throw new MediaServiceError(
        "PEXELS_API_KEY_MISSING",
        "Pexels media provider is not configured. Set PEXELS_API_KEY.",
        503
      );
    }

    const query = buildQuery(request.keywords);
    if (!query) {
      throw new MediaServiceError("MEDIA_QUERY_REQUIRED", "Media search query is required.", 400);
    }

    const page = normalizePage(request.page);
    const perPage = normalizePerPage(request.perPage);
    const url = new URL(`${env.pexelsApiBaseUrl.replace(/\/+$/, "")}/search`);
    url.searchParams.set("query", query);
    url.searchParams.set("page", String(page));
    url.searchParams.set("per_page", String(perPage));

    if (request.orientation) {
      url.searchParams.set("orientation", request.orientation);
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: env.pexelsApiKey,
        },
      });
    } catch {
      throw new MediaServiceError(
        "PEXELS_NETWORK_ERROR",
        "Unable to reach Pexels media provider.",
        502
      );
    }

    if (response.status === 429) {
      throw new MediaServiceError(
        "PEXELS_RATE_LIMITED",
        "Pexels media provider rate limit reached.",
        429
      );
    }

    if (!response.ok) {
      throw new MediaServiceError(
        "PEXELS_REQUEST_FAILED",
        `Pexels media provider request failed with HTTP ${response.status}.`,
        response.status >= 400 && response.status < 500 ? 400 : 502
      );
    }

    const payload = await response.json().catch(() => null) as PexelsSearchResponse | null;
    const assets = (payload?.photos || [])
      .map(toMediaAsset)
      .filter((asset) => asset.url && asset.thumbnailUrl);

    return {
      provider: this.provider,
      query,
      page: payload?.page || page,
      perPage: payload?.per_page || perPage,
      totalResults: payload?.total_results,
      assets,
    };
  }
}

