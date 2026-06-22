import dotenv from "dotenv";

dotenv.config();

export type VertexAdcConfig = {
  project: string;
  location: string;
};

export function getVertexAdcConfig(locationOverride?: string): VertexAdcConfig {
  const project = process.env.GOOGLE_CLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT_ID;
  const location = locationOverride || process.env.GOOGLE_CLOUD_LOCATION || "us";

  if (!project) {
    throw new Error(
      "Missing GOOGLE_CLOUD_PROJECT or GOOGLE_CLOUD_PROJECT_ID. The benchmark uses Vertex AI with Google ADC, so a Google Cloud project is required."
    );
  }

  return { project, location };
}

export function getGoogleGenAIOptions() {
  const { project, location } = getVertexAdcConfig();
  return {
    vertexai: true,
    project,
    location,
  } as const;
}

export function getGoogleGenAIOptionsForLocation(location: string) {
  const { project } = getVertexAdcConfig(location);
  return {
    vertexai: true,
    project,
    location,
  } as const;
}
