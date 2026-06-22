import { MediaServiceError } from "./mediaErrors.js";
import { PexelsProvider } from "./pexelsProvider.js";
import { MediaProvider, MediaSearchRequest, MediaSearchResult } from "./types.js";

export class MediaService {
  private readonly provider: MediaProvider;

  constructor(provider: MediaProvider = new PexelsProvider()) {
    this.provider = provider;
  }

  async searchImages(request: MediaSearchRequest): Promise<MediaSearchResult> {
    if (request.type && request.type !== "image") {
      throw new MediaServiceError(
        "MEDIA_TYPE_NOT_IMPLEMENTED",
        "Video retrieval is not implemented yet.",
        501
      );
    }

    return this.provider.searchImages({ ...request, type: "image" });
  }
}

let mediaService: MediaService | null = null;

export function getMediaService() {
  if (!mediaService) {
    mediaService = new MediaService();
  }
  return mediaService;
}

